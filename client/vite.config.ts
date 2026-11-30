import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// GitHub Pages serves under /volunteer-hub/: the deploy workflow builds with `vite build --base=/volunteer-hub/`.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
