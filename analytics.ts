import type { DriveAggregateFileV1, PoolMonitorLogEntry } from "./monitorTypes";

export type CameraAnalyticsSummary = {
  cameraId: string;
  cameraName: string;
  sampleCount: number;
  avgDebrisIndex: number;
  avgWaterLevelIndex: number;
  streamSuccessRate: number;
  stationaryAllDayRate: number;
  topWaterColors: { label: string; count: number }[];
  lastSampleAt: string | null;
};

export function emptyAggregate(): DriveAggregateFileV1 {
  return { version: 1, updatedAt: new Date(0).toISOString(), cameras: {} };
}

export function mergeLogsUnique(entries: PoolMonitorLogEntry[]): PoolMonitorLogEntry[] {
  const byId = new Map<string, PoolMonitorLogEntry>();
  for (const e of entries) {
    byId.set(e.id, e);
  }
  return [...byId.values()].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

export function mergeDriveAndMemory(
  drive: DriveAggregateFileV1 | null,
  memory: PoolMonitorLogEntry[],
): PoolMonitorLogEntry[] {
  const flat: PoolMonitorLogEntry[] = [...memory];
  if (drive?.cameras) {
    for (const bucket of Object.values(drive.cameras)) {
      flat.push(...bucket.logs);
    }
  }
  return mergeLogsUnique(flat);
}

export function mergeIntoAggregate(
  base: DriveAggregateFileV1,
  newEntries: PoolMonitorLogEntry[],
): DriveAggregateFileV1 {
  const cameras: DriveAggregateFileV1["cameras"] = {};
  for (const k of Object.keys(base.cameras)) {
    const b = base.cameras[k]!;
    cameras[k] = { cameraName: b.cameraName, logs: [...b.logs] };
  }
  for (const entry of newEntries) {
    const prev = cameras[entry.cameraId] ?? { cameraName: entry.cameraName, logs: [] };
    prev.cameraName = entry.cameraName;
    const merged = mergeLogsUnique([entry, ...prev.logs]);
    prev.logs = merged.slice(0, 500);
    cameras[entry.cameraId] = prev;
  }
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    cameras,
  };
}

export function computeCameraAnalytics(logs: PoolMonitorLogEntry[]): CameraAnalyticsSummary[] {
  const byCam = new Map<string, PoolMonitorLogEntry[]>();
  for (const e of logs) {
    const arr = byCam.get(e.cameraId) ?? [];
    arr.push(e);
    byCam.set(e.cameraId, arr);
  }

  return [...byCam.entries()].map(([cameraId, list]) => {
    const n = list.length;
    const cameraName = list[0]?.cameraName ?? cameraId;
    const avgDebrisIndex = n ? list.reduce((s, e) => s + e.debrisIndex, 0) / n : 0;
    const avgWaterLevelIndex = n ? list.reduce((s, e) => s + e.waterLevelIndex, 0) / n : 0;
    const streamOkCount = list.filter((e) => e.streamOk).length;
    const stationaryCount = list.filter((e) => e.cleanerStationaryAllDay).length;
    const colorCounts = new Map<string, number>();
    for (const e of list) {
      colorCounts.set(e.waterColorLabel, (colorCounts.get(e.waterColorLabel) ?? 0) + 1);
    }
    const topWaterColors = [...colorCounts.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    const sorted = [...list].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    return {
      cameraId,
      cameraName,
      sampleCount: n,
      avgDebrisIndex: Math.round(avgDebrisIndex * 10) / 10,
      avgWaterLevelIndex: Math.round(avgWaterLevelIndex * 10) / 10,
      streamSuccessRate: n ? Math.round((streamOkCount / n) * 1000) / 10 : 0,
      stationaryAllDayRate: n ? Math.round((stationaryCount / n) * 1000) / 10 : 0,
      topWaterColors,
      lastSampleAt: sorted[0]?.timestamp ?? null,
    };
  });
}

export function parseDriveAggregateJson(raw: string): DriveAggregateFileV1 | null {
  try {
    const data = JSON.parse(raw) as DriveAggregateFileV1;
    if (data?.version !== 1 || typeof data.cameras !== "object") return null;
    return data;
  } catch {
    return null;
  }
}
