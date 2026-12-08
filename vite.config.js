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
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"], // Pre-cache these file types
        globIgnores: ["og.png"], // link preview image: only crawlers need it
        cleanupOutdatedCaches: true, // Forces the browser to delete old app versions
      },
      manifest: {
        name: "Chalk: Strength Notebook",
        short_name: "Chalk",
        description:
          "Your strength training plans, with every working weight one glance away.",
        theme_color: "#34363B", // Main color for the app toolbar
        background_color: "#16171A", // Color for the splash screen background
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
            src: "pwa-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable", // Android crops this one to its own shape
          },
        ],
      },
    }),
  ],
});
