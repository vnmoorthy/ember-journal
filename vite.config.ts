import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The Vite dev server proxies /api/* to the Express memory+narrator server.
// The app is fully playable WITHOUT the server (deterministic narrator + local
// memory store), but the proxy is what lights up real HydraDB + LLM embellishment.
export default defineConfig(({ command }) => ({
  // Relative base for the GitHub Pages project site; root for local dev.
  base: command === "build" ? "./" : "/",
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8787",
        changeOrigin: true,
      },
    },
  },
}));
