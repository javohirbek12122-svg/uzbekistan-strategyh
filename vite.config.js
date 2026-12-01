import { defineConfig } from "vite";

const isGitHubPages = process.env.GITHUB_ACTIONS === "true";
const repositoryName = process.env.GITHUB_REPOSITORY?.split("/")[1];

export default defineConfig({
  base: isGitHubPages && repositoryName ? `/${repositoryName}/` : "/",
  server: { host: "0.0.0.0" },
  preview: { host: "0.0.0.0" },
  build: {
    target: "es2022",
    sourcemap: false
  }
});
