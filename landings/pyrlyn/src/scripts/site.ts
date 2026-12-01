// Site bundle entry. Every page works without JS; this only enhances the server-rendered markup.
import { idle, q, qa } from "./dom.ts";
import { initErrorRoute } from "./error-route.ts";
import { initAudience, initCopy, initMenus, initNavPin, initTheme } from "./chrome.ts";
import { initHero, initScrollReveal, initShine, initStepReveal, initStill } from "./motion.ts";
import { initTerminals } from "./terminal.ts";
import { initVisuals } from "./visuals.ts";
import { initRing, initScenes } from "./carousels.ts";
import { initTeamPhoto } from "./team.ts";
import { initDocsNav, initToc } from "./docs.ts";
import { initSearch } from "./search.ts";

/** Product-page pricing: the plans widget is a separate chunk, built only when the site has an API_URL. */
function initPlans(): void {
  if (!__PLANS_ENABLED__ || !q("[data-plans][data-api]")) return;
  idle(() => { void import("./plans.ts").then((m) => m.initPlansWidget()); });
}

initErrorRoute();
initMenus(); initTheme(); initNavPin(); initAudience(); initCopy();
initScrollReveal(); initShine(); initStill(); initStepReveal();
initHero();
initTerminals(); initVisuals(); initScenes(); initRing(); initTeamPhoto();
for (const n of qa("[data-dnav]")) initDocsNav(n);
idle(() => { for (const t of qa("[data-toc]")) initToc(t); });
initSearch(); initPlans();
