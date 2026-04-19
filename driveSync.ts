import { google } from "googleapis";
import { OAuth2Client } from "google-auth-library";
import type { DriveAggregateFileV1, PoolMonitorLogEntry } from "./monitorTypes";
import {
  emptyAggregate,
  mergeIntoAggregate,
  parseDriveAggregateJson,
} from "./analytics";
import { getActiveGoogleCredentials } from "./googleTokenStore";

const DRIVE_FILE = "poolwatch_aggregate.json";

function getOAuthConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI || `http://localhost:3000/api/auth/google/callback`;
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret, redirectUri };
}

function createOAuthClient(): OAuth2Client | null {
  const cfg = getOAuthConfig();
  if (!cfg) return null;
  return new OAuth2Client(cfg.clientId, cfg.clientSecret, cfg.redirectUri);
}

function clientFromStoredCredentials(): OAuth2Client | null {
  const creds = getActiveGoogleCredentials();
  const oc = createOAuthClient();
  if (!oc || !creds) return null;
  oc.setCredentials(creds);
  return oc;
}

async function findAggregateFileId(drive: ReturnType<typeof google.drive>): Promise<string | null> {
  const res = await drive.files.list({
    spaces: "appDataFolder",
    q: `name='${DRIVE_FILE}' and trashed=false`,
    fields: "files(id,name)",
    pageSize: 5,
  });
  return res.data.files?.[0]?.id ?? null;
}

export async function readAggregateForOAuthClient(
  auth: OAuth2Client,
): Promise<DriveAggregateFileV1 | null> {
  const drive = google.drive({ version: "v3", auth });
  const id = await findAggregateFileId(drive);
  if (!id) return null;
  const res = await drive.files.get(
    { fileId: id, alt: "media" },
    { responseType: "arraybuffer" },
  );
  const raw = Buffer.from(res.data as ArrayBuffer).toString("utf8");
  return parseDriveAggregateJson(raw);
}

export async function readAggregateFromDrive(): Promise<DriveAggregateFileV1 | null> {
  const auth = clientFromStoredCredentials();
  if (!auth) return null;
  return readAggregateForOAuthClient(auth);
}

export async function writeAggregateToDrive(data: DriveAggregateFileV1): Promise<void> {
  const auth = clientFromStoredCredentials();
  if (!auth) return;
  const drive = google.drive({ version: "v3", auth });
  const body = JSON.stringify(data, null, 0);
  const media = { mimeType: "application/json", body };
  const id = await findAggregateFileId(drive);
  if (id) {
    await drive.files.update({
      fileId: id,
      media,
    });
  } else {
    await drive.files.create({
      requestBody: {
        name: DRIVE_FILE,
        parents: ["appDataFolder"],
      },
      media,
      fields: "id",
    });
  }
}

const pending = new Map<string, PoolMonitorLogEntry>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;

export function scheduleDriveAggregateFlush(entry: PoolMonitorLogEntry) {
  pending.set(entry.id, entry);
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushPendingToDrive().catch((err) => console.error("[driveSync]", err));
  }, 3500);
}

async function flushPendingToDrive() {
  const creds = getActiveGoogleCredentials();
  if (!creds || pending.size === 0) return;
  const batch = [...pending.values()];
  pending.clear();
  let base: DriveAggregateFileV1 = emptyAggregate();
  try {
    const existing = await readAggregateFromDrive();
    if (existing) base = existing;
  } catch {
    /* use empty */
  }
  const merged = mergeIntoAggregate(base, batch);
  await writeAggregateToDrive(merged);
}
