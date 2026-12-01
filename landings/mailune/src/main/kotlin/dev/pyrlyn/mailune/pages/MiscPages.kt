package dev.pyrlyn.mailune.pages

import dev.pyrlyn.mailune.markdown.Esc
import dev.pyrlyn.mailune.html.*
import kotlinx.html.*

/** Not-found page; nginx serves 404.html for any missing path. */
fun Ctx.notFoundPage() = page(PageMeta("/404", "Page not found | Mailune", "This page doesn't exist. Mailune is a local-first mail client with private AI.", "home", noindex = true, bare = true)) {
    section("err") {
        attr("aria-labelledby", "err-title")
        p("err__code") { attr("aria-hidden", "true"); +"404" }
        h1 { id = "err-title"; +"Page not found." }
        p("err__text") { +"This page doesn't exist or has moved." }
        a(url("/"), classes = "btn btn--primary btn--lg") { +"Back to Mailune" }
    }
}

/** Server-error page; the home link is a literal "/" on purpose. */
fun Ctx.serverErrorPage() = page(PageMeta("/500", "Server error · Mailune", "Something went wrong on our side.", "home", noindex = true, bare = true)) {
    section("err err--500") {
        attr("aria-labelledby", "err-title")
        p("err__code") { attr("aria-hidden", "true"); +"500" }
        h1 { id = "err-title"; +"Something went wrong." }
        p("err__text") { +"It's on our side. Please try again in a moment." }
        a("/", classes = "btn btn--primary btn--lg") { +"Back to home" }
    }
}

/**
 * `/mailune/` on this site: the page lives at the root, so this static stub sends old links there.
 * Plain HTML (meta refresh + canonical, noindex) so it works on any static host without server rules.
 */
fun Ctx.legacyRedirectPage(): String {
    val target = Esc.attr(cfg.abs("/"))
    return "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>Mailune</title>" +
        "<meta name=\"robots\" content=\"noindex\"><link rel=\"canonical\" href=\"$target\">" +
        "<meta http-equiv=\"refresh\" content=\"0; url=${Esc.attr(url("/"))}\"></head>" +
        "<body><p><a href=\"${Esc.attr(url("/"))}\">Mailune</a></p></body></html>"
}
