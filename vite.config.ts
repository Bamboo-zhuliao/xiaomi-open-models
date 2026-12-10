import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// 部署到 GitHub Pages：仓库名是 xiaomi-open-models
export default defineConfig({
  plugins: [react()],
  base: "/xiaomi-open-models/",
  build: {
    outDir: "dist",
    assetsDir: "assets",
  },
});
