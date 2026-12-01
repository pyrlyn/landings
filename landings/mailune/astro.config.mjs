// @ts-check
import { copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";

// Static site for mailune.app. Build-time config comes from the environment (see src/lib/config.ts and
// README.md); SITE_URL and SITE_BASE also set Astro's own `site` and `base`.
const site = (process.env.SITE_URL ?? "").trim() || "https://mailune.app";
const rawBase = (process.env.SITE_BASE ?? "/").replace(/^\/+|\/+$/g, "");
const base = rawBase ? `/${rawBase}/` : "/";
const apiUrl = (process.env.API_URL ?? "").trim();
const plansEnabled = /^https?:\/\/\S+$/.test(apiUrl);

/**
 * nginx serves 50x.html for upstream errors: the same page as 500.html.
 * @type {import("astro").AstroIntegration}
 */
const errorPageAlias = {
  name: "pyrlyn:50x-alias",
  hooks: {
    "astro:build:done": ({ dir }) => {
      const out = fileURLToPath(dir);
      copyFileSync(`${out}500.html`, `${out}50x.html`);
    },
  },
};

export default defineConfig({
  site,
  base,
  output: "static",
  // The deploy contract (Dockerfile, docker/static, pyrlyn/infra) serves build/site.
  outDir: "./build/site",
  trailingSlash: "ignore",
  compressHTML: true,
  build: { format: "directory", assets: "_assets" },
  integrations: [errorPageAlias],
  vite: {
    // The plans widget talks to the backend only on a site built with API_URL; without it the
    // bundle is dropped at build time.
    define: { __PLANS_ENABLED__: JSON.stringify(plansEnabled) },
  },
});
