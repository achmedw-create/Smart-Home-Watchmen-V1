import type { Credentials } from "google-auth-library";

let activeCredentials: Credentials | null = null;

/** Used by background Drive sync (last signed-in Google account on this server). */
export function setActiveGoogleCredentials(creds: Credentials | null) {
  activeCredentials = creds;
}

export function getActiveGoogleCredentials(): Credentials | null {
  return activeCredentials;
}
