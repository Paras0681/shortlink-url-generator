import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// /api/* -> http://127.0.0.1:8000/* (no CORS setup needed on the backend)
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": { target: "http://127.0.0.1/api/", rewrite: (p) => p.replace(/^\/api/, "") } } },
});
