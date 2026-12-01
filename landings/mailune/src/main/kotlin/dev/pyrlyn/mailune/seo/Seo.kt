package dev.pyrlyn.mailune.seo

import dev.pyrlyn.mailune.config.SiteConfig
import dev.pyrlyn.mailune.content.Project
import dev.pyrlyn.mailune.content.Site.BRAND
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonArray
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/**
 * SEO helpers: meta text and schema.org JSON-LD nodes (port of src/lib/seo.ts). Every value comes from
 * the site's content; nothing invents ratings, reviews or prices. The only offer is the free edition ($0).
 */
class Seo(private val cfg: SiteConfig) {
    fun abs(path: String = "/") = cfg.abs(path)
    val homeUrl get() = abs("/")
    val orgId get() = "${abs("/")}#organization"
    val websiteId get() = "${abs("/")}#website"
    @Suppress("UNUSED_PARAMETER") fun appId(slug: String) = "${abs("/")}#software"

    fun organization() = buildJsonObject {
        put("@type", "Organization"); put("@id", orgId); put("name", "Pyrlyn"); put("url", cfg.pyrlyn("/"))
        put("logo", abs("/pyrlyn/pyrlyn-mark-on-dark-1000.png"))
        put("sameAs", buildJsonArray { add(JsonPrimitive("https://github.com/pyrlyn")) })
    }

    fun website(description: String) = buildJsonObject {
        put("@type", "WebSite"); put("@id", websiteId); put("name", BRAND); put("url", homeUrl)
        put("description", description); put("inLanguage", "en")
        put("publisher", buildJsonObject { put("@id", orgId) })
    }

    /** Operating systems named in the project's own Install section. */
    fun operatingSystems(installMd: String?): String {
        val os = listOf("macOS" to Regex("macos", RegexOption.IGNORE_CASE), "Linux" to Regex("linux", RegexOption.IGNORE_CASE), "Windows" to Regex("windows|powershell", RegexOption.IGNORE_CASE))
        return os.filter { it.second.containsMatchIn(installMd ?: "") }.joinToString(", ") { it.first }.ifEmpty { "macOS, Linux" }
    }

    fun softwareApplication(t: Project, description: String, installMd: String?, features: List<String>): JsonObject {
        val url = abs("/")
        return buildJsonObject {
            put("@type", "SoftwareApplication"); put("@id", appId(t.id)); put("name", t.title); put("description", description); put("url", url)
            put("applicationCategory", "DeveloperApplication"); put("applicationSubCategory", "Command-line tool")
            put("operatingSystem", operatingSystems(installMd)); put("softwareVersion", t.version)
            put("image", abs("/images/${t.id}/og.jpg")); put("downloadUrl", "${t.repo}/releases"); put("installUrl", "$url#install")
            if (features.isNotEmpty()) put("featureList", JsonArray(features.map(::JsonPrimitive)))
            put("isAccessibleForFree", true)
            put("offers", buildJsonObject { put("@type", "Offer"); put("name", "Free · open source"); put("price", "0"); put("priceCurrency", "USD"); put("url", "$url#pricing") })
            put("publisher", buildJsonObject { put("@id", orgId) })
            put("sameAs", JsonArray(listOfNotNull(t.repo, t.homepage).map(::JsonPrimitive)))
            put("mainEntityOfPage", url)
        }
    }

    fun sourceCode(t: Project) = buildJsonObject {
        put("@type", "SoftwareSourceCode"); put("@id", "${abs("/")}#source"); put("name", "${t.title} source code")
        put("codeRepository", t.repo); put("programmingLanguage", "Rust")
        put("targetProduct", buildJsonObject { put("@id", appId(t.id)) })
    }

    fun breadcrumbs(items: List<Pair<String, String>>) = buildJsonObject {
        put("@type", "BreadcrumbList")
        put("itemListElement", JsonArray(items.mapIndexed { i, (name, url) -> buildJsonObject { put("@type", "ListItem"); put("position", i + 1); put("name", name); put("item", url) } }))
    }

    fun techArticle(t: Project, headline: String, description: String, url: String, sourceUrl: String?, section: String?) = buildJsonObject {
        put("@type", "TechArticle"); put("@id", "$url#article"); put("headline", headline.take(110)); put("description", description)
        put("url", url); put("mainEntityOfPage", url); put("inLanguage", "en"); put("image", abs("/images/${t.id}/og.jpg"))
        if (!section.isNullOrEmpty()) put("articleSection", section)
        put("about", buildJsonObject { put("@type", "SoftwareApplication"); put("@id", appId(t.id)); put("name", t.title); put("url", abs("/")) })
        put("isPartOf", buildJsonObject { put("@id", websiteId) })
        put("publisher", buildJsonObject { put("@id", orgId) })
        if (!sourceUrl.isNullOrEmpty()) put("isBasedOn", sourceUrl)
    }

    /** One schema.org graph, safe to inline in a <script>. */
    fun graph(nodes: List<JsonElement>): String =
        JsonObject(mapOf("@context" to JsonPrimitive("https://schema.org"), "@graph" to JsonArray(nodes))).toString().replace("<", "\\u003c")

    data class ProductSeo(val title: String, val description: String)

    companion object {
        /** Copywriter-approved product <title> and meta description, keyed by project id. */
        val PRODUCT_SEO: Map<String, ProductSeo> = mapOf(
            "mailune" to ProductSeo("Mailune: local-first mail client with private AI | Pyrlyn", "Mailune is a local-first mail client with private AI for macOS, iOS, Windows, Linux, Android and the web. In development, no release yet."),
        )

        /** Markdown to plain text (comments, link targets and emphasis marks dropped). */
        fun plain(s: String = "") = s.replace(Regex("<!--[\\s\\S]*?-->"), "").replace(Regex("\\[([^\\]]*)\\]\\([^)]*\\)"), "$1")
            .replace(Regex("[`*_]"), "").replace("&lt;", "<").replace("&gt;", ">").replace("&amp;", "&").replace(Regex("\\s+"), " ").trim()

        /** Cut at a sentence end if one is late enough, else at a word boundary. */
        fun clip(text: String, max: Int = 160): String {
            val t = text.replace(Regex("\\s+"), " ").trim()
            if (t.length <= max) return t
            val cut = t.substring(0, max)
            val dot = Regex("[.!?](?=\\s)[^.!?]*$").find(cut)?.range?.first ?: -1
            return if (dot > max * 0.5) cut.substring(0, dot + 1) else "${cut.substring(0, max - 1).replace(Regex("[\\s,;:—-]+\\S*$"), "")}…"
        }

        fun firstSentence(md: String = "") = Regex("^(.*?[.!?])(\\s|$)").find(plain(md))?.groupValues?.get(1) ?: ""

        fun wordClip(text: String, max: Int): String {
            val t = text.replace(Regex("\\s+"), " ").trim()
            if (t.length <= max) return t
            return "${t.substring(0, max - 1).replace(Regex("\\s+\\S*$"), "").replace(Regex("[\\s,;:—-]+$"), "")}…"
        }

        fun productTitle(t: Project): String {
            PRODUCT_SEO[t.id]?.let { return it.title }
            val lead = "${t.title}: ${t.tagline.removeSuffix(".").split(" — ")[0]}"
            return if (lead.length + BRAND.length + 3 <= 60) "$lead | $BRAND" else wordClip(lead, 60)
        }

        fun productDescription(t: Project, overviewMd: String?): String {
            PRODUCT_SEO[t.id]?.let { return it.description }
            val more = firstSentence(overviewMd ?: "")
            return if (more.isNotEmpty() && t.tagline.length + 1 + more.length <= 155) "${t.tagline} $more" else clip(t.tagline, 155)
        }

        fun docsIndexTitle(product: String) = "$product docs: guides, commands and config | $BRAND"
        fun docsIndexDescription(product: String, tagline: String, pages: Int, groups: List<String>) =
            wordClip("$product documentation: ${tagline.removeSuffix(".")}. $pages pages: ${groups.joinToString(", ")}.", 155)

        fun documentationTitle(title: String, product: String, file: String?): String {
            val language = file?.let { Regex("^(ru|uk)/").find(it)?.groupValues?.get(1) }
            val tail = " · $product docs${language?.let { " ($it)" } ?: ""}"
            val doc = plain(title)
            val full = "$doc$tail | $BRAND"
            if (full.length <= 60) return full
            if (doc.length + tail.length <= 60) return "$doc$tail"
            return "${wordClip(doc, 60 - tail.length)}$tail"
        }

        fun documentationDescription(title: String, product: String, summary: String, tagline: String, shared: Boolean): String {
            val own = plain(summary)
            val fallback = "${plain(title)} in the $product docs: ${tagline.removeSuffix(".")}."
            val text = when { own.isEmpty() -> fallback; shared -> "${plain(title)}: $own"; own.length < 50 -> "$own $fallback"; else -> own }
            return wordClip(text, 155)
        }
    }
}
