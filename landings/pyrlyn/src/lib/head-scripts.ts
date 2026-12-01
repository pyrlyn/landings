// Inline <head> scripts: theme before first paint, analytics bootstrap. Kept byte-for-byte with the
// previous site, only the IDs come from the build config.
import { CFG } from "./config.ts";
import { jsString } from "./html.ts";

/** Theme: a saved choice (localStorage "pyrlyn-theme") wins, otherwise the system setting; applied before first paint. */
export const themeScript = (darkBg: string) =>
  `(function(){const darkBg = ${jsString(darkBg)};\n(function(){var d=document.documentElement,s=null;try{s=localStorage.getItem("pyrlyn-theme")}catch(e){}var m=s==="light"||s==="dark"?s:(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");d.setAttribute("data-mode",m);d.dataset.darkBg=darkBg;d.style.colorScheme=m;window.__applyThemeMeta=function(m){var c=document.getElementById("meta-theme-color");if(c)c.setAttribute("content",m==="light"?"#f4f6f9":darkBg);var k=document.getElementById("meta-color-scheme");if(k)k.setAttribute("content",m)};document.addEventListener("DOMContentLoaded",function(){window.__applyThemeMeta(m)});window.__applyThemeMeta(m)})()})();`;

/** Adds the "intro" class (load entrance in motion.css) before first paint, only when motion is allowed. */
export const INTRO_SCRIPT = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("intro")`;

export const analyticsEnabled = () => CFG.gaMeasurementId !== "" || CFG.posthogKey !== "";

/** GA4 + PostHog bootstrap: gtag queue and PostHog stub at once, libraries after window load + idle. */
export const analyticsScript = () =>
  `(function(){const gaId = ${jsString(CFG.gaMeasurementId)};\nconst phKey = ${jsString(CFG.posthogKey)};\nconst phHost = ${jsString(CFG.posthogHost)};\nconst lazy = ${CFG.deferAnalytics};\n(function(){\n` +
  `if(gaId){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config",gaId);}\n` +
  `function run(){if(gaId){var g=document.createElement("script");g.async=!0;g.src="https://www.googletagmanager.com/gtag/js?id="+gaId;document.head.appendChild(g);}\n` +
  `if(phKey){!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once unregister identify alias reset opt_in_capturing opt_out_capturing has_opted_out_capturing get_distinct_id getFeatureFlag isFeatureEnabled onFeatureFlags".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);posthog.init(phKey,{api_host:phHost,person_profiles:"identified_only"});}}\n` +
  `if(!lazy)return run();function idle(){window.requestIdleCallback?requestIdleCallback(run,{timeout:3000}):setTimeout(run,1)}\n` +
  `document.readyState==="complete"?idle():addEventListener("load",idle,{once:!0});})()})();`;

/**
 * Satoshi variable woff2 on the Fontshare CDN: the exact file api.fontshare.com/v2/css?f[]=satoshi@1
 * references; preloaded with an inline @font-face instead of the render-blocking Fontshare stylesheet.
 */
export const FONT_URL = "https://cdn.fontshare.com/wf/NWBQYJIM7GCZ5XWD7D26ARB3VDY55ZRT/K63EV2KZIGKLE7RANQ2U42S6SVHU5RJ7/X6XYTKIVDUW7GZTZPZNN4EUM5KH54KHF.woff2";
export const FONT_FACE_CSS = `@font-face{font-family:"Satoshi";src:url("${FONT_URL}") format("woff2");font-weight:300 900;font-style:normal;font-display:block}`;

export const CHEVRON_UP = `<svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true"><path d="m3 7.5 3-3 3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;
export const CHEVRON_DOWN = `<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;
