import type { APIRoute } from "astro";
import { abs } from "../lib/config";

export const GET: APIRoute = () => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${abs("/sitemap-index.xml")}\n`, { headers: { "Content-Type": "text/plain" } });
