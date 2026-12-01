// Every indexable page path, in sitemap order: home, support, team, then each product with its docs.
import { getTools } from "./catalog.ts";
import { getProductDocs, productsWithDocs } from "./docs.ts";

export async function sitemapPaths(): Promise<string[]> {
  const paths = ["/", "/support/", "/team/"];
  const withDocs = new Set(productsWithDocs());
  for (const t of await getTools()) {
    paths.push(`/${t.id}/`);
    if (withDocs.has(t.id)) {
      paths.push(`/${t.id}/docs/`);
      for (const p of getProductDocs(t.id).pages) paths.push(`/${t.id}/docs/${p.slug}/`);
    }
  }
  return paths;
}
