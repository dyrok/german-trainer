import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8787",
        changeOrigin: true,
      },
    },
  },
  build: {
    target: "es2020",
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("@codemirror") || id.includes("@lezer")) {
              return "vendor-codemirror";
            }
            if (id.includes("react-dom") || id.includes("/react/") || id.includes("scheduler")) {
              return "vendor-react";
            }
            if (id.includes("framer-motion") || id.includes("motion-dom") || id.includes("motion-utils")) {
              return "vendor-motion";
            }
            if (id.includes("firebase/firestore") || id.includes("@firebase/firestore")) {
              return "vendor-firebase-fs";
            }
            if (id.includes("firebase") || id.includes("@firebase") || id.includes("idb")) {
              return "vendor-firebase-core";
            }
            if (id.includes("katex")) {
              return "vendor-katex";
            }
            if (id.includes("lucide-react")) {
              return "vendor-icons";
            }
            return;
          }
          if (id.includes("/src/data/sprint2/")) {
            return "data-sprint2";
          }
          if (id.includes("/src/data/sem3Curriculum") || id.includes("/src/data/placePredictCurriculum")) {
            return "data-sem3";
          }
          if (id.includes("/src/data/dsaCurriculum")) {
            return "data-dsa";
          }
          if (
            id.includes("/src/data/codingProblems") ||
            id.includes("/src/data/problemsHR") ||
            id.includes("/src/data/problemsLC")
          ) {
            return "data-problems";
          }
          if (id.includes("/src/data/fromScratchLessons")) {
            return "data-scratch";
          }
          if (
            id.includes("/src/data/cppBossLabs") ||
            id.includes("/src/data/code100Harnesses") ||
            id.includes("/src/data/harnesses")
          ) {
            return "data-harnesses";
          }
          if (id.endsWith("/src/data.js")) {
            return "data-core";
          }
        },
      },
    },
  },
});
