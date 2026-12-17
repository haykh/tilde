import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { basename, resolve } from "node:path";

// Built into the Hugo site's static/ folder, served at <site>/toys/<this folder's name>/.
// Asset paths are relative (base "./"), so it works under any base URL.
const name = basename(__dirname);

export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    outDir: resolve(__dirname, "../../static/toys", name),
    emptyOutDir: true,
  },
});
