// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// /api requests from the React dev server are forwarded to Express
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5291,
    proxy: { "/api": "http://localhost:4291" }
  }
});
