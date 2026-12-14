import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { existsSync } from "node:fs";
import { resolve } from "path";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "pages-clean-urls",
      configureServer({ middlewares, config }) {
        // Mirror Pages' extensionless static articles in the Vite development server.
        middlewares.use((request, _response, next) => {
          const url = new URL(request.url ?? "/", "http://localhost");
          const path = url.pathname;
          if (/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\/?$/.test(path)) {
            const file =
              path === "/blogs" || path === "/blogs/"
                ? "/blogs/index.html"
                : path + ".html";
            if (existsSync(config.publicDir + file))
              request.url = file + url.search;
          }
          next();
        });
      },
    },
  ],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
});
