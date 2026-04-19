import type { Express, Request, Response } from "express";
import { spawn } from "child_process";
import { PNG } from "pngjs";
import type { PoolMonitorLogEntry } from "./monitorTypes";
import { emitMonitorLog } from "./monitorEvents";

export type { PoolMonitorLogEntry } from "./monitorTypes";

type RegisteredCam = { streamUrl: string; name: string };

type CamRuntimeState = {
  prevSignature: number[] | null;
  dayKey: string;
  cleanerHasMovedToday: boolean;
};

const MAX_LOGS = 2000;
/** Module-level log ring for analytics / Drive merge (single server instance). */
const monitorLogs: PoolMonitorLogEntry[] = [];

export function getMonitorLogsSnapshot(): PoolMonitorLogEntry[] {
  return [...monitorLogs];
}

const MSE_MOVE_THRESHOLD = 14;
const LOWER_REGION_START = 0.45;
const CLEANER_BAND_START = 0.72;

function calendarDayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function captureFramePng(rtspUrl: string, ffmpegBinary: string, timeoutMs: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const args = [
      "-hide_banner",
      "-loglevel",
      "error",
      "-rtsp_transport",
      "tcp",
      "-i",
      rtspUrl,
      "-frames:v",
      "1",
      "-f",
      "image2pipe",
      "-vcodec",
      "png",
      "-",
    ];
    const proc = spawn(ffmpegBinary, args, { stdio: ["ignore", "pipe", "pipe"] });
    const chunks: Buffer[] = [];
    const stderr: Buffer[] = [];
    proc.stdout.on("data", (c: Buffer) => chunks.push(c));
    proc.stderr.on("data", (c: Buffer) => stderr.push(c));
    const timer = setTimeout(() => {
      proc.kill("SIGTERM");
      reject(new Error("Frame capture timed out"));
    }, timeoutMs);
    proc.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    proc.on("close", (code) => {
      clearTimeout(timer);
      const errText = Buffer.concat(stderr).toString("utf8").trim();
      if (code === 0 && chunks.length) {
        resolve(Buffer.concat(chunks));
      } else {
        reject(new Error(errText || `ffmpeg exited with code ${code}`));
      }
    });
  });
}

function sampleSignature(data: Uint8Array, width: number, height: number): number[] {
  const y0 = Math.floor(height * CLEANER_BAND_START);
  const sig: number[] = [];
  const stepX = Math.max(1, Math.floor(width / 10));
  const stepY = Math.max(1, Math.floor((height - y0) / 6));
  for (let y = y0; y < height; y += stepY) {
    for (let x = 0; x < width; x += stepX) {
      const i = (width * y + x) << 2;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      sig.push(0.299 * r + 0.587 * g + 0.114 * b);
    }
  }
  return sig;
}

function signatureMse(a: number[], b: number[]): number {
  if (!a.length || a.length !== b.length) return 999;
  let s = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i]! - b[i]!;
    s += d * d;
  }
  return s / a.length;
}

function classifyWaterColor(meanR: number, meanG: number, meanB: number): string {
  const sum = meanR + meanG + meanB;
  if (sum < 55) return "Dark / low light";
  const max = Math.max(meanR, meanG, meanB);
  const min = Math.min(meanR, meanG, meanB);
  const sat = max === 0 ? 0 : (max - min) / max;
  const avg = sum / 3;
  if (sat < 0.14 && avg > 155) return "Pale / cloudy";
  if (meanG > meanR + 14 && meanG > meanB + 6) return "Green tint";
  if (meanB > meanR + 12 && meanB >= meanG - 8) return "Clear blue";
  if (avg > 175 && sat < 0.22) return "Milky / hazy";
  return "Balanced turquoise";
}

function analyzeFrame(pngBuffer: Buffer, state: CamRuntimeState): Omit<PoolMonitorLogEntry, "id" | "timestamp" | "cameraId" | "cameraName" | "streamOk" | "errorMessage"> & { streamOk: boolean; errorMessage?: string } {
  let png: PNG;
  try {
    png = PNG.sync.read(pngBuffer);
  } catch {
    return {
      waterColorLabel: "—",
      waterLevelIndex: 0,
      debrisIndex: 0,
      cleanerMovedThisInterval: null,
      cleanerHasMovedToday: state.cleanerHasMovedToday,
      cleanerStationaryAllDay: !state.cleanerHasMovedToday,
      streamOk: false,
      errorMessage: "Invalid image data",
    };
  }

  const { width, height, data } = png;
  const y0 = Math.floor(height * LOWER_REGION_START);
  let rSum = 0,
    gSum = 0,
    bSum = 0,
    count = 0;
  let edgeAcc = 0,
    edgeN = 0;
  let upperLuma = 0,
    upperN = 0;
  const upperEnd = Math.floor(height * 0.28);

  for (let y = 0; y < upperEnd; y += 2) {
    for (let x = 0; x < width; x += 4) {
      const i = (width * y + x) << 2;
      upperLuma += 0.299 * data[i]! + 0.587 * data[i + 1]! + 0.114 * data[i + 2]!;
      upperN++;
    }
  }

  for (let y = y0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (width * y + x) << 2;
      const r = data[i]!;
      const g = data[i + 1]!;
      const b = data[i + 2]!;
      rSum += r;
      gSum += g;
      bSum += b;
      count++;
    }
  }

  for (let y = y0; y < height; y += 2) {
    for (let x = 1; x < width; x += 2) {
      const i = (width * y + x) << 2;
      const j = (width * y + x - 1) << 2;
      const l1 = 0.299 * data[i]! + 0.587 * data[i + 1]! + 0.114 * data[i + 2]!;
      const l0 = 0.299 * data[j]! + 0.587 * data[j + 1]! + 0.114 * data[j + 2]!;
      edgeAcc += Math.abs(l1 - l0);
      edgeN++;
    }
  }

  const meanR = rSum / count;
  const meanG = gSum / count;
  const meanB = bSum / count;
  const waterColorLabel = classifyWaterColor(meanR, meanG, meanB);

  const lowerLuma = (0.299 * meanR + 0.587 * meanG + 0.114 * meanB);
  const upperMean = upperN ? upperLuma / upperN : lowerLuma;
  const waterLevelIndex = Math.max(0, Math.min(100, Math.round(52 + (lowerLuma - upperMean) * 0.55)));

  const edgeMean = edgeN ? edgeAcc / edgeN : 0;
  const debrisIndex = Math.max(0, Math.min(100, Math.round((edgeMean / 28) * 100)));

  const sig = sampleSignature(data, width, height);
  let cleanerMovedThisInterval: boolean | null = null;
  if (state.prevSignature && state.prevSignature.length === sig.length) {
    const mse = signatureMse(sig, state.prevSignature);
    cleanerMovedThisInterval = mse > MSE_MOVE_THRESHOLD;
    if (cleanerMovedThisInterval) state.cleanerHasMovedToday = true;
  }
  state.prevSignature = sig;

  return {
    waterColorLabel,
    waterLevelIndex,
    debrisIndex,
    cleanerMovedThisInterval,
    cleanerHasMovedToday: state.cleanerHasMovedToday,
    cleanerStationaryAllDay: !state.cleanerHasMovedToday,
    streamOk: true,
  };
}

function simulatedMetrics(cameraId: string, now: Date): Omit<PoolMonitorLogEntry, "id" | "timestamp" | "cameraId" | "cameraName"> {
  const t = Math.floor(now.getTime() / 900000);
  const h = (cameraId + t).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const colors = ["Clear blue", "Balanced turquoise", "Pale / cloudy", "Green tint"];
  const moved = (h % 5) === 0;
  return {
    waterColorLabel: colors[h % colors.length]!,
    waterLevelIndex: 45 + (h % 40),
    debrisIndex: (h * 3) % 101,
    cleanerMovedThisInterval: moved,
    cleanerHasMovedToday: moved || (h % 7 !== 0),
    cleanerStationaryAllDay: (h % 7 === 0) && !moved,
    streamOk: true,
  };
}

export function attachPoolMonitoring(app: Express, ffmpegBinary: string | undefined) {
  const registered = new Map<string, RegisteredCam>();
  const camState = new Map<string, CamRuntimeState>();

  const intervalMs = Number(process.env.POOL_MONITOR_INTERVAL_MS) || 15 * 60 * 1000;

  function ensureCamState(cameraId: string): CamRuntimeState {
    const today = calendarDayKey();
    let st = camState.get(cameraId);
    if (!st) {
      st = { prevSignature: null, dayKey: today, cleanerHasMovedToday: false };
      camState.set(cameraId, st);
      return st;
    }
    if (st.dayKey !== today) {
      st.dayKey = today;
      st.cleanerHasMovedToday = false;
      st.prevSignature = null;
    }
    return st;
  }

  function pushLog(entry: PoolMonitorLogEntry) {
    monitorLogs.unshift(entry);
    if (monitorLogs.length > MAX_LOGS) monitorLogs.length = MAX_LOGS;
    emitMonitorLog(entry);
  }

  async function sampleCamera(cameraId: string, cam: RegisteredCam) {
    const now = new Date();
    const st = ensureCamState(cameraId);
    const id = `${cameraId}-${now.getTime()}`;

    if (!cam.streamUrl.startsWith("rtsp://") || !ffmpegBinary) {
      const sim = simulatedMetrics(cameraId, now);
      if (sim.cleanerMovedThisInterval) st.cleanerHasMovedToday = true;
      pushLog({
        id,
        timestamp: now.toISOString(),
        cameraId,
        cameraName: cam.name,
        ...sim,
        cleanerHasMovedToday: st.cleanerHasMovedToday,
        cleanerStationaryAllDay: !st.cleanerHasMovedToday,
        streamOk: true,
        errorMessage: !ffmpegBinary ? "FFmpeg unavailable; using simulated sample" : "Non-RTSP URL; using simulated sample",
      });
      return;
    }

    try {
      const pngBuf = await captureFramePng(cam.streamUrl, ffmpegBinary, 45000);
      const metrics = analyzeFrame(pngBuf, st);
      pushLog({
        id,
        timestamp: now.toISOString(),
        cameraId,
        cameraName: cam.name,
        waterColorLabel: metrics.waterColorLabel,
        waterLevelIndex: metrics.waterLevelIndex,
        debrisIndex: metrics.debrisIndex,
        cleanerMovedThisInterval: metrics.cleanerMovedThisInterval,
        cleanerHasMovedToday: st.cleanerHasMovedToday,
        cleanerStationaryAllDay: !st.cleanerHasMovedToday,
        streamOk: metrics.streamOk,
        errorMessage: metrics.errorMessage,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      pushLog({
        id,
        timestamp: now.toISOString(),
        cameraId,
        cameraName: cam.name,
        waterColorLabel: "—",
        waterLevelIndex: 0,
        debrisIndex: 0,
        cleanerMovedThisInterval: null,
        cleanerHasMovedToday: st.cleanerHasMovedToday,
        cleanerStationaryAllDay: !st.cleanerHasMovedToday,
        streamOk: false,
        errorMessage: msg,
      });
    }
  }

  async function runAllSamples() {
    const tasks = [...registered.entries()].map(([id, cam]) => sampleCamera(id, cam));
    await Promise.allSettled(tasks);
  }

  let timer: ReturnType<typeof setInterval> | null = null;

  function startScheduler() {
    if (timer) return;
    timer = setInterval(runAllSamples, intervalMs);
    void runAllSamples();
  }

  app.post("/api/monitoring/register", (req: Request, res: Response) => {
    const { cameraId, streamUrl, name } = (req.body ?? {}) as Record<string, unknown>;
    if (!cameraId || !streamUrl) {
      res.status(400).json({ error: "cameraId and streamUrl are required" });
      return;
    }
    registered.set(String(cameraId), { streamUrl: String(streamUrl), name: String(name || cameraId) });
    startScheduler();
    res.json({ ok: true, intervalMs });
  });

  app.get("/api/monitoring/logs", (req: Request, res: Response) => {
    const cameraId = typeof req.query.cameraId === "string" ? req.query.cameraId : undefined;
    const slice = cameraId ? monitorLogs.filter((l) => l.cameraId === cameraId) : monitorLogs;
    res.json({ logs: slice, intervalMs });
  });
}
