import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1];
const isUserPages = repoName?.endsWith(".github.io");

export default defineConfig({
  base: isUserPages ? "/" : repoName ? `/${repoName}/` : "/",
  plugins: [react()],
});
