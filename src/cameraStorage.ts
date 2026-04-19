import type { CameraConfig } from "./types/camera";

const STORAGE_PREFIX = "poolwatch_cameras_v1";

function anonKey() {
  return STORAGE_PREFIX;
}

function userKey(email: string) {
  return `${STORAGE_PREFIX}:${email.trim().toLowerCase()}`;
}

function isCameraConfig(x: unknown): x is CameraConfig {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return typeof o.name === "string" && typeof o.streamUrl === "string";
}

function normalizeCameras(raw: unknown): CameraConfig[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isCameraConfig).map((c) => ({ ...c }));
}

export function loadCamerasFromStorage(signedInEmail: string | null): CameraConfig[] {
  if (typeof window === "undefined") return [];
  try {
    if (signedInEmail) {
      const k = userKey(signedInEmail);
      const userRaw = localStorage.getItem(k);
      if (userRaw) {
        return normalizeCameras(JSON.parse(userRaw));
      }
      const legacy = localStorage.getItem(anonKey());
      if (legacy) {
        const parsed = normalizeCameras(JSON.parse(legacy));
        if (parsed.length) {
          localStorage.setItem(k, JSON.stringify(parsed));
        }
        return parsed;
      }
      return [];
    }
    const legacy = localStorage.getItem(anonKey());
    if (!legacy) return [];
    return normalizeCameras(JSON.parse(legacy));
  } catch {
    return [];
  }
}

export function saveCamerasToStorage(cameras: CameraConfig[], signedInEmail: string | null) {
  if (typeof window === "undefined") return;
  try {
    const key = signedInEmail ? userKey(signedInEmail) : anonKey();
    localStorage.setItem(key, JSON.stringify(cameras));
  } catch {
    // ignore quota / private mode
  }
}
