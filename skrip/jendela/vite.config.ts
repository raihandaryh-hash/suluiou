import { defineConfig } from "vite";
import path from "path";
export default defineConfig({ root: __dirname, base: "./", publicDir: false, resolve: { alias: { "@": path.resolve(__dirname, "../../src") } }, build: { outDir: "/tmp/bakar-jendela", emptyOutDir: true } });
