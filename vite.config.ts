import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === "github" ? "/VEKO/" : "./",
  clearScreen: false,
  server: {
    host: "127.0.0.1",
    port: 1420,
    strictPort: true,
  },
  build: {
    target: "es2022",
    sourcemap: true,
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks: {
          "react-core": ["react", "react-dom", "zustand"],
          "three-core": ["three"],
          "three-react": ["@react-three/fiber", "@react-three/drei"],
        },
      },
    },
  },
}));
