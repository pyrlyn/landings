package dev.pyrlyn.mailune.e2e

import com.microsoft.playwright.Page
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotEquals
import kotlin.test.assertTrue

/** The Kotlin/JS bundle (`:web`) enhances the pre-rendered markup; each widget is exercised once. */
class BehaviorTest {
    private fun <T> onPage(path: String, width: Int = 1280, block: (Page) -> T): T {
        val page = Site.newPage(blockExternal = true, width = width)
        return try { page.navigate(Site.server.origin + path); block(page) } finally { Site.close(page) }
    }

    @Test
    fun `theme toggle switches and persists the mode`() = onPage("/") { p ->
        val html = p.locator("html")
        val before = html.getAttribute("data-mode") ?: "dark"
        p.locator("[data-theme-toggle]").first().click()
        val after = html.getAttribute("data-mode")
        assertNotEquals(before, after, "data-mode should flip")
        assertEquals(after, p.evaluate("localStorage.getItem('pyrlyn-theme')"))
        p.reload()
        assertEquals(after, p.locator("html").getAttribute("data-mode"), "saved theme applies on reload")
    }

    @Test
    fun `menu opens and closes on Escape and outside click`() = onPage("/", width = 390) { p ->
        val menu = p.locator("details[data-menu]").first()
        menu.locator("summary").click()
        assertTrue(menu.getAttribute("open") != null, "menu should open")
        p.keyboard().press("Escape")
        assertTrue(menu.getAttribute("open") == null, "Escape should close the menu")
        menu.locator("summary").click()
        p.mouse().click(5.0, 600.0)
        assertTrue(menu.getAttribute("open") == null, "outside click should close the menu")
    }

    @Test
    fun `only Mailune is on this site, other product routes return HTTP 404`() {
        val page = Site.newPage()
        try {
            for (path in listOf("/rtok/", "/ketch/", "/cox/", "/team/", "/support/")) {
                val res = page.navigate(Site.server.origin + path)
                assertEquals(404, res?.status(), "$path should be HTTP 404 on the Mailune site")
            }
        } finally { Site.close(page) }
    }

    @Test
    fun `old mailune path forwards to the root`() = onPage("/mailune/") { p ->
        p.waitForURL(Site.server.origin + "/")
        assertTrue(p.locator("h1#p-title").innerText().startsWith("Mailune"))
    }
}
