import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "https://137.23.62.42",
        changeOrigin: true,
        secure: true
      }
    }
  }
});
