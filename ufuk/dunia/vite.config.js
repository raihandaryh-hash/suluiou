import { defineConfig } from "vite";
export default defineConfig({ base: "./", build: { target: "es2022", outDir: "dist", assetsInlineLimit: 0, chunkSizeWarningLimit: 2000, modulePreload: false, rollupOptions: { output: { entryFileNames: "dunia.js", chunkFileNames: "[name].js" } } } });
