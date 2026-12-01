// The site's stylesheets (src/styles), minified and inlined into each page so first paint needs no
// stylesheet request. The sheets keep their exact source order: global (tokens, base, brand
// components), utilities, products, motion, search, light theme, wide screens; docs pages add docs.css.
import globalCss from "../styles/global.css?raw";
import utilitiesCss from "../styles/tailwind-utilities.css?raw";
import productsCss from "../styles/products.css?raw";
import motionCss from "../styles/motion.css?raw";
import searchCss from "../styles/search.css?raw";
import lightCss from "../styles/light.css?raw";
import wideCss from "../styles/wide.css?raw";
import docsCssRaw from "../styles/docs.css?raw";
import { minifyCss } from "./minify.ts";

export const SITE_CSS = minifyCss([globalCss, utilitiesCss, productsCss, motionCss, searchCss, lightCss, wideCss].join("\n"));
export const DOCS_CSS = minifyCss(docsCssRaw);
