import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/images/bathroom": "http://localhost:5000",
      "/images/box": "http://localhost:5000",
      "/images/cover": "http://localhost:5000",
      "/images/interior": "http://localhost:5000",
      "/images/plans": "http://localhost:5000",
      "/images/site": "http://localhost:5000",
      "/images/staircase": "http://localhost:5000",
    },
  },
})
