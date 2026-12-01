import type { APIRoute } from "astro";
import { abs } from "../lib/config";
import { sitemapPaths } from "../lib/routes";

export const GET: APIRoute = async () => {
  const urls = (await sitemapPaths()).map((p) => `<url><loc>${abs(p)}</loc></url>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { "Content-Type": "application/xml" },
  });
};
