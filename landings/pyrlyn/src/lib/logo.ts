// Pyrlyn Prompt logo (from @pyrlyn/brand, copied into src/assets/brand), inlined so it takes the page's brand tokens.
import lockupSvg from "../assets/brand/pyrlyn-lockup-on-dark.svg?raw";
import markSvg from "../assets/brand/pyrlyn-mark-on-dark.svg?raw";

const inner = (svg: string) =>
  svg.trim()
    .replace(/^<svg[^>]*>|<\/svg>$/g, "")
    .replace(/#F4F2ED/gi, "currentColor")
    .replace(/<path fill="(#(?:F2B33D|4C8DFF))"/gi, '<path class="brand__cursor" fill="$1"')
    .replace(/#(?:F2B33D|4C8DFF)/gi, "var(--accent)");

export const LOGO_LOCKUP = inner(lockupSvg);
export const LOGO_MARK = inner(markSvg);
