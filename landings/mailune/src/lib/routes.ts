// Every indexable page path, in sitemap order. The Mailune page is the site root; /mailune/ is a
// noindex redirect stub and stays out of the sitemap.
export async function sitemapPaths(): Promise<string[]> {
  return ["/"];
}
