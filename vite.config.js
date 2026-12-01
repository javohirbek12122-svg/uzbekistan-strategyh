import { defineConfig } from "vite";

export default defineConfig({
  // GitHub Pages serves this repository beneath /<repo-name>/.
  base: "/uzbekistan-strategyh/",
  server: { host: "0.0.0.0" },
  preview: { host: "0.0.0.0" },
  build: {
    target: "es2022",
    sourcemap: false
  }
});
