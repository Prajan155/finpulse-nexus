import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/stocks": {
        target: "https://finpulse-backend-8b9k.onrender.com/",
        changeOrigin: true,
        secure: true,
      },
      "/symbols": {
        target: "https://finpulse-backend-8b9k.onrender.com/",
        changeOrigin: true,
        secure: true,
      },
      "/correlation": {
        target: "https://finpulse-backend-8b9k.onrender.com/",
        changeOrigin: true,
        secure: true,

      },
      "/api": {
        target: "https://finpulse-backend-8b9k.onrender.com/",
        changeOrigin: true,
        secure: true,
      },  
    },
  },
});