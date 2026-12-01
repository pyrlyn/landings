package dev.pyrlyn.mailune.content

/** Site-wide constants for the standalone Mailune landing (copied from landings/pyrlyn and trimmed to Mailune). */
object Site {
    /** Site brand: Mailune is a Pyrlyn product; the nav logo, footer and GitHub org are Pyrlyn. */
    const val BRAND = "Pyrlyn"

    data class Pro(val price: String, val features: List<String>)

    /** PLACEHOLDER Pro tiers per tool. Front matter `pro_price` overrides the price. Nothing here is a real offer. */
    val PRO: Map<String, Pro> = emptyMap()
    val PRO_FALLBACK = Pro("$0 / mo", listOf("Team features", "Hosted dashboard", "Priority support"))

    /** Products that are completely free: no Pro tier, no price, no paid options anywhere on the site. */
    val FREE_ONLY: Set<String> = emptySet()
    fun isFreeOnly(slug: String) = slug in FREE_ONLY

    /** Footnote for every Pro price shown on the site. */
    const val PRO_PRICE_NOTE = "* Free during the preview (beta) version."

    /** Short real "free" highlights per tool for the pricing table. */
    val FREE_HIGHLIGHTS: Map<String, List<String>> = mapOf(
        "mailune" to listOf("Direct to IMAP, JMAP, Gmail and Graph", "On-device AI by default", "Encrypted mail stays local"),
    )

    data class LicenseItem(val name: String, val text: String)
    data class License(val short: String, val lead: String, val items: List<LicenseItem>)

    /** One license wording for every project. */
    val LICENSE = License(
        short = "GPLv3 or commercial — your choice",
        lead = "",
        items = listOf(
            LicenseItem("GNU GPLv3", "free for open-source applications on any platform, including embedded systems."),
            LicenseItem("Commercial license", "for proprietary applications, including embedded systems."),
        ),
    )
    val LICENSE_OVERRIDES: Map<String, License> = emptyMap()
    fun licenseFor(slug: String) = LICENSE_OVERRIDES[slug] ?: LICENSE

    data class Theme(val accent: String, val accent2: String, val accentLight: String, val bg: String, val images: String)

    /** Page themes. Front matter accents override these for project pages. */
    val THEMES: Map<String, Theme> = mapOf(
        "home" to Theme("#4C8DFF", "#3EE6C4", "#2F6BDB", "#070910", "home"),
        "mailune" to Theme("#8FB4D9", "#B7D0E8", "#335C8C", "#171714", "mailune"),
    )
    fun theme(key: String) = THEMES[key] ?: THEMES.getValue("home")

    /** Release status per product; a `status` in synced front matter wins. */
    val RELEASE_STATUS: Map<String, String> = mapOf(
        "mailune" to "In development · no release yet",
    )
    const val RELEASE_STATUS_FALLBACK = "In development"

    /** README facts the synced site copy does not carry but the page must keep. */
    val CAVEATS: Map<String, String> = emptyMap()

    data class Category(val id: String, val label: String, val description: String, val order: Int)

    val CATEGORIES = listOf(
        Category("ai", "AI & agents", "Coding agents, local models and token savings.", 1),
        Category("devtools", "Developer tools", "CLI, build, terminal and editor tooling.", 2),
        Category("languages", "Languages & formats", "Compilers and machine-readable formats.", 3),
        Category("apps", "Apps", "End-user applications.", 4),
    )

    /**
     * The one product of this standalone landing. Catalog.load requires content/projects/mailune.md.
     * The Pyrlyn site (landings/pyrlyn) keeps a short Mailune teaser page that links here.
     */
    val VISIBLE_PRODUCTS: Set<String> = setOf("mailune")

    /** Category per product slug. A new, renamed or removed product must be updated here. */
    val PRODUCT_CATEGORY: Map<String, String> = mapOf(
        "mailune" to "apps",
    )
    fun categoryOf(slug: String) = CATEGORIES.find { it.id == PRODUCT_CATEGORY[slug] }
}
