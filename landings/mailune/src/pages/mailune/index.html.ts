// `/mailune/` on this site: the page lives at the root, so this static stub sends old links there.
// Plain HTML (meta refresh + canonical, noindex) so it works on any static host without server rules.
import type { APIRoute } from "astro";
import { abs, url } from "../../lib/config";
import { esc } from "../../lib/html";

export const GET: APIRoute = () => {
  const target = esc(abs("/"));
  const home = esc(url("/"));
  return new Response(
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Mailune</title>` +
      `<meta name="robots" content="noindex"><link rel="canonical" href="${target}">` +
      `<meta http-equiv="refresh" content="0; url=${home}"></head>` +
      `<body><p><a href="${home}">Mailune</a></p></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
};
