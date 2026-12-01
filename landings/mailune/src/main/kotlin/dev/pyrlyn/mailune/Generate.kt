package dev.pyrlyn.mailune

import dev.pyrlyn.mailune.build.AssetPipeline
import dev.pyrlyn.mailune.config.SiteConfig
import dev.pyrlyn.mailune.content.Catalog
import dev.pyrlyn.mailune.content.Docs
import dev.pyrlyn.mailune.content.Names
import dev.pyrlyn.mailune.html.Assets
import dev.pyrlyn.mailune.html.Ctx
import dev.pyrlyn.mailune.pages.*
import dev.pyrlyn.mailune.styles.Styles
import java.io.File
import kotlin.system.measureTimeMillis

/** Static site generator: `./gradlew generateSite` → build/site (port of `astro build`). */
fun main(args: Array<String>) {
    val out = File(args.getOrNull(0) ?: "build/site")
    val js = File(args.getOrNull(1) ?: "web/build/kotlin-webpack/js/productionExecutable/web.js")
    val intro = File(args.getOrNull(2) ?: "web-intro/build/kotlin-webpack/js/productionExecutable/web-intro.js")
    val plans = File(args.getOrNull(3) ?: "web-plans/build/kotlin-webpack/js/productionExecutable/web-plans.js")
    val ms = measureTimeMillis { generate(File("."), out, SiteConfig.fromEnv(), js, intro, plans) }
    println("landing: generated ${out.walkTopDown().count { it.extension == "html" }} pages into $out in ${ms}ms")
    // Written last, after a complete site, so `./gradlew dev` never reloads onto a half-written build/site.
    args.getOrNull(4)?.let { File(it).writeText(System.currentTimeMillis().toString()) }
}

/** Renders every route into [out]; [webJs], [introJs] and [plansJs] are the Kotlin/JS production bundles. */
fun generate(root: File, out: File, cfg: SiteConfig, webJs: File, introJs: File, plansJs: File) {
    val content = File(root, "content")
    val publicDir = File(root, "public")

    // Product subcommands used anywhere in the synced copy, so "<name> <cmd>" stays lowercase.
    Names.harvestFromMarkdown(content.walkTopDown().filter { it.isFile && it.extension == "md" }.map { it.readText() }.toList())

    out.deleteRecursively()
    out.mkdirs()
    publicDir.copyRecursively(out, overwrite = true)

    // Assets: CSS is inlined into each page (like the Astro build) to keep first paint request-free;
    // JS (Kotlin/JS, see web/ and web-intro/) ships as one hashed, cacheable script plus the lazily loaded intro.
    val siteCss = Styles.site
    val docsCss = Styles.docs
    val assetDir = File(out, "_assets").apply { mkdirs() }
    fun emit(name: String, ext: String, body: String): String {
        if (ext == "js") AssetPipeline.assertNoMarkdownParser("$name.$ext", body)
        val file = "$name.${AssetPipeline.hash(body)}.$ext"
        File(assetDir, file).writeText(body)
        return "/_assets/$file"
    }
    val js = emit("site", "js", webJs.readText())
    val intro = emit("intro-gl", "js", introJs.readText())
    // The backend client is only reachable with an API URL, so without one the bundle is not shipped.
    val plans = if (cfg.apiUrl.isNotEmpty()) emit("plans", "js", plansJs.readText()) else null

    val catalog = Catalog.load(File(content, "projects"))
    val docs = Docs(File(content, "docs"), cfg)
    val ctx = Ctx(cfg, catalog, docs, publicDir, Assets(siteCss, docsCss, js, intro, plans))

    val pages = linkedMapOf<String, String>()
    // The Mailune page is the site root; the catalog has exactly this one product (Site.VISIBLE_PRODUCTS).
    val mailune = requireNotNull(catalog.byId("mailune")) { "content/projects/mailune.md is required" }
    pages["index.html"] = ctx.productPage(mailune)
    pages["404.html"] = ctx.notFoundPage()
    pages["500.html"] = ctx.serverErrorPage()
    pages["50x.html"] = pages.getValue("500.html")
    // Not in the sitemap: a noindex stub that forwards /mailune/ to the root.
    val redirects = mapOf("mailune/index.html" to ctx.legacyRedirectPage())
    val withDocs = docs.productsWithDocs().toSet()
    for (t in catalog.tools) {
        if (t.id in withDocs) {
            pages["${t.id}/docs/index.html"] = ctx.docsIndexPage(t)
            for (p in docs.get(t.id).pages) pages["${t.id}/docs/${p.slug}/index.html"] = ctx.docPage(t, p)
        }
    }
    for ((path, html) in pages) File(out, path).apply { parentFile.mkdirs() }.writeText(html)
    for ((path, html) in redirects) File(out, path).apply { parentFile.mkdirs() }.writeText(html)

    // robots.txt + sitemap.
    val urls = pages.keys.filter { it.endsWith("index.html") }
        .map { cfg.abs("/" + it.removeSuffix("index.html")) }
    File(out, "sitemap-0.xml").writeText(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?><urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">" +
            urls.joinToString("") { "<url><loc>$it</loc></url>" } + "</urlset>",
    )
    File(out, "sitemap-index.xml").writeText(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?><sitemapindex xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\"><sitemap><loc>${cfg.abs("/sitemap-0.xml")}</loc></sitemap></sitemapindex>",
    )
    File(out, "robots.txt").writeText("User-agent: *\nAllow: /\n\nSitemap: ${cfg.abs("/sitemap-index.xml")}\n")
}
