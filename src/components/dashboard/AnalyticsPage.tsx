import React, { useCallback, useEffect, useState } from "react";
import { BarChart3, Droplets, Gauge, Bot, Radio, Cloud } from "lucide-react";

type CameraSummary = {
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

type SummaryResponse = {
  driveConnected: boolean;
  driveFilePresent: boolean;
  mergedSampleCount: number;
  cameras: CameraSummary[];
};

export default function AnalyticsPage() {
  const [data, setData] = useState<SummaryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/analytics/summary", { credentials: "include" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as SummaryResponse;
      setData(json);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Statistical analysis</h1>
          <p className="text-slate-500 mt-1 max-w-2xl">
            Aggregates monitoring samples per camera. When you sign in with Google, historical rows stored in your
            Drive <span className="font-semibold text-slate-700">App Data</span> folder are merged with live server
            memory for this session.
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span
            className={`px-3 py-1.5 rounded-full font-bold uppercase tracking-wide text-xs ${
              data?.driveConnected ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"
            }`}
          >
            {data?.driveConnected ? "Drive linked" : "Drive not linked"}
          </span>
          {data?.driveFilePresent === false && data?.driveConnected && (
            <span className="text-xs text-amber-700 font-medium">No cloud file yet — data will appear after the next sync.</span>
          )}
        </div>
      </div>

      {loading && <p className="text-slate-500">Loading analytics…</p>}
      {error && <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-800 text-sm">{error}</div>}

      {data && !data.cameras.length && (
        <div className="p-6 rounded-2xl bg-white border border-slate-100 text-slate-600">
          No monitoring samples yet. Open <strong>Monitoring</strong> to register cameras and wait for a sample interval.
        </div>
      )}

      {data && data.mergedSampleCount > 0 && (
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 text-blue-900 text-sm flex items-start gap-3">
          <BarChart3 className="shrink-0 mt-0.5" size={20} />
          <div>
            <p className="font-bold">Merged sample count: {data.mergedSampleCount}</p>
            <p className="text-blue-800/90 mt-1">
              De-duplicated by sample id across Google Drive App Data and this server&apos;s in-memory ring buffer.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {data?.cameras.map((cam) => (
          <div
            key={cam.cameraId}
            className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-slate-900">{cam.cameraName}</h2>
                <p className="text-xs font-mono text-slate-400 mt-1">{cam.cameraId}</p>
              </div>
              <div className="text-right text-xs text-slate-500">
                <div className="font-bold text-slate-800">{cam.sampleCount} samples</div>
                {cam.lastSampleAt && (
                  <div className="mt-1">Last: {new Date(cam.lastSampleAt).toLocaleString()}</div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <MiniStat
                icon={<Droplets className="text-blue-500" size={18} />}
                label="Avg debris index"
                value={String(cam.avgDebrisIndex)}
              />
              <MiniStat
                icon={<Gauge className="text-amber-500" size={18} />}
                label="Avg water level"
                value={String(cam.avgWaterLevelIndex)}
              />
              <MiniStat
                icon={<Radio className="text-emerald-500" size={18} />}
                label="Stream success"
                value={`${cam.streamSuccessRate}%`}
              />
              <MiniStat
                icon={<Bot className="text-violet-500" size={18} />}
                label="Stationary-all-day rate"
                value={`${cam.stationaryAllDayRate}%`}
              />
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Cloud size={14} />
                Water colour distribution
              </h3>
              <div className="space-y-2">
                {cam.topWaterColors.map((row) => (
                  <div key={row.label} className="flex items-center gap-3">
                    <span className="text-xs text-slate-600 w-40 truncate shrink-0" title={row.label}>
                      {row.label}
                    </span>
                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{
                          width: `${Math.min(100, (row.count / Math.max(1, cam.sampleCount)) * 100)}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-700 w-8 text-right">{row.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MiniStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
      <div className="flex items-center gap-2 text-slate-500 mb-2">{icon}</div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-black text-slate-900 mt-1">{value}</p>
    </div>
  );
}
