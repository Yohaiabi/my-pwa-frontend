import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate", // Automatically update the app when a new version is available
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg}"], // Pre-cache these file types
        cleanupOutdatedCaches: true, // Forces the browser to delete old app versions
      },
      manifest: {
        name: "LiftLog: Strength Tracker",
        short_name: "LiftLog",
        description:
          "A simple, modern PWA to track your workout weights, exercises, and progress.",
        theme_color: "#1E2A3A", // Main color for the app toolbar
        background_color: "#F5F7FA", // Color for the splash screen background
        display: "standalone", // Opens the app in its own window
        scope: "/",
        start_url: "/",
        icons: [
          // Icons for different devices and contexts
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable", // An adaptive icon for Android
          },
        ],
      },
    }),
  ],
});
