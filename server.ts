import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());

  // Spotify Auth URL
  app.get("/api/auth/spotify/url", (req, res) => {
    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    const appUrl = process.env.APP_URL;
    const redirectUri = `${appUrl || 'http://localhost:3000'}/auth/spotify/callback`;

    console.log("Request for Spotify Auth URL received");
    
    const missingVars = [];
    if (!clientId) missingVars.push("SPOTIFY_CLIENT_ID");
    if (!clientSecret) missingVars.push("SPOTIFY_CLIENT_SECRET");
    if (!appUrl) missingVars.push("APP_URL");

    if (missingVars.length > 0) {
      console.error("Missing environment variables:", missingVars.join(", "));
      return res.status(500).json({ 
        error: "Configuration Error",
        details: `缺少环境变量: ${missingVars.join(", ")}。请在 Settings 菜单中设置它们。`
      });
    }

    const scope = "user-read-private user-read-email user-read-playback-state user-modify-playback-state user-read-currently-playing";
    const state = Math.random().toString(36).substring(7);
    
    const params = new URLSearchParams({
      response_type: "code",
      client_id: clientId!,
      scope: scope,
      redirect_uri: redirectUri,
      state: state,
    });

    const authUrl = `https://accounts.spotify.com/authorize?${params.toString()}`;
    res.json({ url: authUrl });
  });

  // Spotify Callback
  app.get("/auth/spotify/callback", async (req, res) => {
    const { code } = req.query;
    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    const appUrl = process.env.APP_URL;
    const redirectUri = `${appUrl || 'http://localhost:3000'}/auth/spotify/callback`;

    if (!code) return res.send("Error: No code provided");

    try {
      const response = await axios.post(
        "https://accounts.spotify.com/api/token",
        new URLSearchParams({
          grant_type: "authorization_code",
          code: code as string,
          redirect_uri: redirectUri,
        }).toString(),
        {
          headers: {
            Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      const { access_token, refresh_token, expires_in } = response.data;

      // Set cookies with iframe-compatible settings
      res.cookie("spotify_access_token", access_token, {
        maxAge: expires_in * 1000,
        httpOnly: true,
        secure: true,
        sameSite: "none",
      });

      res.cookie("spotify_refresh_token", refresh_token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
      });

      // Send success message to parent window and close popup
      res.send(`
        <html>
          <body>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'SPOTIFY_AUTH_SUCCESS' }, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
            <p>Authentication successful. This window should close automatically.</p>
          </body>
        </html>
      `);
    } catch (error: any) {
      console.error("Spotify Auth Error:", error.response?.data || error.message);
      res.status(500).send("Authentication failed");
    }
  });

  // Get Spotify User Data
  app.get("/api/spotify/me", async (req, res) => {
    const token = req.cookies.spotify_access_token;
    if (!token) return res.status(401).json({ error: "Not authenticated" });

    try {
      const response = await axios.get("https://api.spotify.com/v1/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      res.json(response.data);
    } catch (error: any) {
      res.status(error.response?.status || 500).json(error.response?.data || { error: "Failed to fetch user" });
    }
  });

  // Logout
  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("spotify_access_token", { sameSite: "none", secure: true });
    res.clearCookie("spotify_refresh_token", { sameSite: "none", secure: true });
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
