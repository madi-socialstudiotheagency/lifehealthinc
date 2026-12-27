import base44 from "@base44/vite-plugin"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:3000',
    },
  },
  plugins: [
    react(),
    base44({
      // Support for legacy code that imports the base44 SDK with @integrations, @entities, etc.
      // can be removed if the code has been updated to use the new SDK imports from @base44/sdk
      legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === "true"
    })
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("@base44")) return "base44";
          if (id.includes("@tanstack")) return "query";
          if (
            id.includes("react-dom") ||
            id.includes("react-router") ||
            id.includes("/node_modules/react/") ||
            id.includes("scheduler")
          ) return "react-vendor";
        }
      }
    }
  }
})
