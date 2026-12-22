import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // The course asks for a readable (not minified) build with source maps.
  build: {
    sourcemap: true,
    minify: false,
  },
});
