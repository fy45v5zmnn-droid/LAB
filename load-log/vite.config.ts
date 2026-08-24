import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Deployed as a static site. `base` is overridable so the same build can sit
// at a domain root (Vercel/Netlify) or under a sub-path (GitHub Pages).
export default defineConfig({
  base: process.env.VITE_BASE ?? "/",
  plugins: [react(), tailwindcss()],
});
