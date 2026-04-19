import "./envBootstrap";
import express from "express";
import { createServer as createViteServer } from "vite";
import { WebSocketServer } from "ws";
import ffmpeg from "fluent-ffmpeg";
import ffmpegStatic from "ffmpeg-static";
import path from "path";
import { fileURLToPath } from "url";
import { attachPoolMonitoring } from "./poolMonitor";
import { sessionMiddleware, attachGoogleAuthRoutes } from "./googleAuth";
import { setMonitorLogListener } from "./monitorEvents";
import { scheduleDriveAggregateFlush } from "./driveSync";

// Set ffmpeg path
if (ffmpegStatic) {
  ffmpeg.setFfmpegPath(ffmpegStatic);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "512kb" }));
  app.use(sessionMiddleware);
  attachGoogleAuthRoutes(app);

  const ffmpegBinary = ffmpegStatic ?? undefined;
  attachPoolMonitoring(app, ffmpegBinary);
  setMonitorLogListener((entry) => scheduleDriveAggregateFlush(entry));

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Mock Camera Health Data
  let cameraHealth: Record<string, any> = {
    'main-pool': {
      status: 'HEALTHY',
      lastCheck: new Date().toISOString(),
      checks: {
        reachability: true,
        frameDelivery: true,
        frameQuality: 0.95,
        codec: 'mpeg1video',
        latency: 140,
        nightVision: true
      }
    }
  };

  app.get("/api/cameras/:id/health", (req, res) => {
    const health = cameraHealth[req.params.id];
    if (health) {
      res.json(health);
    } else {
      res.status(404).json({ error: "Camera not found" });
    }
  });

  // Simulate background health checks
  setInterval(() => {
    Object.keys(cameraHealth).forEach(id => {
      // Randomly degrade health for demo purposes
      const isHealthy = Math.random() > 0.1;
      cameraHealth[id] = {
        ...cameraHealth[id],
        status: isHealthy ? 'HEALTHY' : 'DEGRADED',
        lastCheck: new Date().toISOString(),
        checks: {
          ...cameraHealth[id].checks,
          latency: Math.floor(100 + Math.random() * 200),
          frameQuality: 0.8 + Math.random() * 0.2
        }
      };
    });
  }, 60000); // Check every minute

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  // WebSocket server for RTSP streaming
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const { pathname } = new URL(request.url!, `http://${request.headers.host}`);

    if (pathname === '/api/stream') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on("connection", (ws, req) => {
    const url = new URL(req.url!, `http://${req.headers.host}`);
    const rtspUrl = url.searchParams.get("url");

    if (!rtspUrl) {
      ws.close(1008, "Missing RTSP URL");
      return;
    }

    console.log(`Starting stream for: ${rtspUrl}`);

    let isKilled = false;
    let dataSent = false;

    // Note: This requires ffmpeg to be installed in the environment
    const command = ffmpeg(rtspUrl)
      .inputOptions([
        "-rtsp_transport", "tcp"
      ])
      .addOptions([
        "-f", "mpegts",
        "-codec:v", "mpeg1video",
        "-s", "640x480",
        "-b:v", "1000k",
        "-bf", "0",
        "-an" // Remove audio for better stability and lower latency
      ])
      .on("start", (commandLine) => {
        console.log("FFmpeg started: " + commandLine);
      })
      .on("error", (err) => {
        // Suppress logs for intentional kills
        if (isKilled || err.message.includes('SIGKILL') || err.message.includes('SIGTERM')) {
          return;
        }
        
        console.error(`FFmpeg error: ${err.message}`);
        if (ws.readyState === ws.OPEN) {
          ws.send(JSON.stringify({ error: `Stream error: ${err.message}` }));
          ws.close();
        }
      })
      .on("end", () => {
        console.log("Stream ended");
        if (ws.readyState === ws.OPEN) {
          ws.close();
        }
      });

    const ffStream = command.pipe();

    ffStream.on("data", (chunk) => {
      if (!dataSent) {
        console.log(`First chunk of data received for ${rtspUrl} (${chunk.length} bytes)`);
        dataSent = true;
      }
      if (ws.readyState === ws.OPEN) {
        ws.send(chunk);
      }
    });

    ws.on("close", () => {
      console.log("Client disconnected, cleaning up FFmpeg");
      isKilled = true;
      try {
        command.kill("SIGTERM");
      } catch (e) {
        // Ignore kill errors
      }
    });
  });
}

startServer();
