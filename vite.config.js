import { defineConfig } from "vite";

const isGitHubPages = process.env.GITHUB_ACTIONS === "true";
const repositoryName = process.env.GITHUB_REPOSITORY?.split("/")[1];

export default defineConfig({
  base: isGitHubPages && repositoryName ? `/${repositoryName}/` : "/",
  server: { host: "0.0.0.0" },
  preview: { host: "0.0.0.0" },
  build: {
    target: "es2022",
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react-vendor",
              test: /node_modules[\\/]react(?:-dom)?[\\/]/,
              priority: 30
            },
            {
              name: "supabase-vendor",
              test: /node_modules[\\/]@supabase[\\/]/,
              priority: 25
            },
            {
              name: "gsap-vendor",
              test: /node_modules[\\/]gsap[\\/]/,
              priority: 22
            },
            {
              name: "three-engine",
              test: /node_modules[\\/]three[\\/]/,
              minSize: 100_000,
              maxSize: 320_000,
              priority: 20
            }
          ]
        }
      }
    }
  }
});
