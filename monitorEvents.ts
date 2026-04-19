import type { PoolMonitorLogEntry } from "./monitorTypes";

type Listener = (entry: PoolMonitorLogEntry) => void;

let listener: Listener | null = null;

export function setMonitorLogListener(fn: Listener | null) {
  listener = fn;
}

export function emitMonitorLog(entry: PoolMonitorLogEntry) {
  listener?.(entry);
}
