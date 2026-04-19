import type { Express, Request, Response } from "express";
import session from "express-session";
import { google } from "googleapis";
import { OAuth2Client, type Credentials } from "google-auth-library";
import { getMonitorLogsSnapshot } from "./poolMonitor";
import {
  computeCameraAnalytics,
  mergeDriveAndMemory,
} from "./analytics";
import { readAggregateForOAuthClient } from "./driveSync";
import { setActiveGoogleCredentials } from "./googleTokenStore";

declare module "express-session" {
  interface SessionData {
    oauthTokens?: Credentials;
    userProfile?: { email: string; name?: string; picture?: string };
  }
}

const SCOPES = [
  "openid",
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
  "https://www.googleapis.com/auth/drive.appdata",
];

function getOAuthConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI || `http://localhost:3000/api/auth/google/callback`;
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret, redirectUri };
}

export function createOAuth2Client(): OAuth2Client | null {
  const cfg = getOAuthConfig();
  if (!cfg) return null;
  return new OAuth2Client(cfg.clientId, cfg.clientSecret, cfg.redirectUri);
}

export const sessionMiddleware = session({
  name: "poolwatch.sid",
  secret: process.env.SESSION_SECRET || "dev-poolwatch-session-change-me",
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 14 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  },
});

export function attachGoogleAuthRoutes(app: Express) {
  app.get("/api/auth/google", (req: Request, res: Response) => {
    const client = createOAuth2Client();
    if (!client) {
      res.status(503).send("Google OAuth is not configured (missing GOOGLE_CLIENT_ID / SECRET).");
      return;
    }
    const url = client.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      scope: SCOPES,
      include_granted_scopes: true,
    });
    res.redirect(url);
  });

  app.get("/api/auth/google/callback", async (req: Request, res: Response) => {
    const oauthError = typeof req.query.error === "string" ? req.query.error : "";
    if (oauthError) {
      const safe = oauthError === "access_denied" ? "access_denied" : "oauth";
      res.redirect(`/?authError=${encodeURIComponent(safe)}`);
      return;
    }

    const client = createOAuth2Client();
    if (!client) {
      res.redirect("/?authError=config");
      return;
    }
    const code = typeof req.query.code === "string" ? req.query.code : "";
    if (!code) {
      res.redirect("/?authError=nocode");
      return;
    }
    try {
      const { tokens } = await client.getToken(code);
      client.setCredentials(tokens);
      req.session.oauthTokens = tokens;

      const oauth2 = google.oauth2({ version: "v2", auth: client });
      const { data } = await oauth2.userinfo.get();
      req.session.userProfile = {
        email: data.email ?? "",
        name: data.name ?? undefined,
        picture: data.picture ?? undefined,
      };

      setActiveGoogleCredentials(tokens);

      await new Promise<void>((resolve, reject) => {
        req.session.save((err) => (err ? reject(err) : resolve()));
      });

      res.redirect("/?signedIn=1");
    } catch (e) {
      console.error("[googleAuth] callback", e);
      res.redirect("/?authError=callback");
    }
  });

  app.get("/api/auth/me", (req: Request, res: Response) => {
    const profile = req.session.userProfile;
    const hasTokens = !!req.session.oauthTokens;
    res.json({
      authenticated: hasTokens && !!profile?.email,
      user: profile ?? null,
      driveAppData: hasTokens,
      googleConfigured: !!createOAuth2Client(),
    });
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    if (!req.session) {
      setActiveGoogleCredentials(null);
      res.json({ ok: true });
      return;
    }
    req.session.destroy((err) => {
      setActiveGoogleCredentials(null);
      if (err) {
        res.status(500).json({ ok: false });
        return;
      }
      res.clearCookie("poolwatch.sid", { path: "/" });
      res.json({ ok: true });
    });
  });

  app.get("/api/analytics/summary", async (req: Request, res: Response) => {
    const memory = getMonitorLogsSnapshot();
    let driveAgg = null;
    const client = createOAuth2Client();
    const tokens = req.session.oauthTokens;
    if (client && tokens) {
      try {
        client.setCredentials(tokens);
        driveAgg = await readAggregateForOAuthClient(client);
      } catch (e) {
        console.error("[analytics] drive read", e);
      }
    }
    const merged = mergeDriveAndMemory(driveAgg, memory);
    const byCamera = computeCameraAnalytics(merged);
    res.json({
      driveConnected: !!tokens && !!createOAuth2Client(),
      driveFilePresent: !!driveAgg,
      mergedSampleCount: merged.length,
      cameras: byCamera,
    });
  });
}
