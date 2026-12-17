import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // In development the API runs separately on :5000. Proxying keeps
    // everything on one origin, so the auth cookie works like in production.
    proxy: { "/api": "http://localhost:5000" },
  },
});
