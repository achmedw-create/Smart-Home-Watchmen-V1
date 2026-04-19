import React, { useCallback, useEffect, useState } from "react";
import { ClipboardList, Droplets, Gauge, Leaf, RefreshCw, Bot } from "lucide-react";
import { CameraConfig } from "../../types/camera";
import type { PoolMonitorLogEntry } from "@/monitorTypes";

interface MonitoringPageProps {
  cameras: CameraConfig[];
}

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function formatInterval(ms: number) {
  if (ms >= 60000) return `${Math.round(ms / 60000)} min`;
  return `${Math.round(ms / 1000)} s`;
}

export default function MonitoringPage({ cameras }: MonitoringPageProps) {
  const [logs, setLogs] = useState<PoolMonitorLogEntry[]>([]);
  const [intervalMs, setIntervalMs] = useState(15 * 60 * 1000);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const registerCameras = useCallback(async () => {
    for (const c of cameras) {
      const cameraId = c.id ?? "default";
      try {
        await fetch("/api/monitoring/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            cameraId,
            streamUrl: c.streamUrl,
            name: c.name,
          }),
        });
      } catch {
        // registration is best-effort; logs fetch will surface errors
      }
    }
  }, [cameras]);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await fetch("/api/monitoring/logs", { credentials: "include" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { logs: PoolMonitorLogEntry[]; intervalMs: number };
      setLogs(data.logs ?? []);
      if (typeof data.intervalMs === "number") setIntervalMs(data.intervalMs);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load logs");
    } finally {
      setLoading(false);
    }
  }, [cameras]);

  useEffect(() => {
    void registerCameras();
  }, [registerCameras]);

  useEffect(() => {
    void fetchLogs();
    const t = setInterval(() => void fetchLogs(), 60_000);
    return () => clearInterval(t);
  }, [fetchLogs]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Pool monitoring log</h1>
          <p className="text-slate-500 mt-1">
            Water colour, level index, debris score, and pool cleaner motion are sampled every{" "}
            <span className="font-semibold text-slate-700">{formatInterval(intervalMs)}</span> per registered camera.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void registerCameras().then(() => fetchLogs());
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricHint
          icon={<Droplets className="text-blue-500" size={20} />}
          title="Water colour"
          text="Estimated from dominant tones in the lower frame (heuristic, not a lab measurement)."
        />
        <MetricHint
          icon={<Gauge className="text-amber-500" size={20} />}
          title="Water level"
          text="Relative index (0–100) from lighting contrast between upper and lower regions of the frame."
        />
        <MetricHint
          icon={<Leaf className="text-emerald-500" size={20} />}
          title="Debris"
          text="Texture / edge activity in the pool region; higher values suggest more surface disturbance or debris."
        />
        <MetricHint
          icon={<Bot className="text-violet-500" size={20} />}
          title="Pool cleaner"
          text="Compares the bottom band of the image to the prior sample. “Stationary all day” means no motion detected since local midnight."
        />
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-800 text-sm font-medium">{error}</div>
      )}

      {cameras.length === 0 && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 text-amber-900 text-sm">
          Add a camera from onboarding or the Cameras tab so the server can register an RTSP URL for scheduled sampling.
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <ClipboardList size={20} className="text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">15-minute samples</h2>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-auto">
            {loading ? "Loading…" : `${logs.length} entries`}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 whitespace-nowrap">Time</th>
                <th className="px-4 py-3 whitespace-nowrap">Camera</th>
                <th className="px-4 py-3 whitespace-nowrap">Water colour</th>
                <th className="px-4 py-3 whitespace-nowrap">Level</th>
                <th className="px-4 py-3 whitespace-nowrap">Debris</th>
                <th className="px-4 py-3 whitespace-nowrap">Cleaner this interval</th>
                <th className="px-4 py-3 whitespace-nowrap">Stationary all day</th>
                <th className="px-4 py-3 min-w-[140px]">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!logs.length && !loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                    No samples yet. They appear after the first interval once a camera is registered from the dashboard.
                  </td>
                </tr>
              ) : (
                logs.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap font-mono text-xs">
                      {formatTime(row.timestamp)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{row.cameraName}</td>
                    <td className="px-4 py-3 text-slate-700">{row.waterColorLabel}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{row.waterLevelIndex}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-bold ${row.debrisIndex > 60 ? "text-amber-600" : row.debrisIndex > 35 ? "text-slate-800" : "text-emerald-600"}`}
                      >
                        {row.debrisIndex}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {row.cleanerMovedThisInterval === null ? (
                        <span className="text-slate-400">—</span>
                      ) : row.cleanerMovedThisInterval ? (
                        <span className="text-blue-600 font-bold">Moved</span>
                      ) : (
                        <span className="text-slate-600">Still</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {row.cleanerStationaryAllDay ? (
                        <span className="text-emerald-600 font-bold">Yes</span>
                      ) : (
                        <span className="text-amber-700 font-bold">No</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 leading-snug">
                      {!row.streamOk && <span className="text-red-600 font-semibold block">Stream error</span>}
                      {row.errorMessage}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MetricHint({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="p-4 rounded-2xl border border-slate-100 bg-white shadow-sm flex gap-3">
      <div className="shrink-0 w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center">{icon}</div>
      <div>
        <p className="text-xs font-bold text-slate-900 uppercase tracking-wide">{title}</p>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{text}</p>
      </div>
    </div>
  );
}
