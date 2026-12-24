import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  site: "https://worshipmanager.org",
  integrations: [mdx(), sitemap(), react()],
  vite: {
    plugins: [tailwindcss()],
    server: {
      // The API only allows the live site's origin, and its session cookie is same-site.
      // For a local API, run with API_PROXY_TARGET=http://localhost:3000.
      proxy: {
        "/api": {
          target: process.env.API_PROXY_TARGET ?? "https://api.worshipmanager.org",
          changeOrigin: true,
        },
      },
    },
  },
});
