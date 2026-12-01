// The plans widget: loaded by the site bundle on product pages built with API_URL. It asks the backend for
// the product's plans, swaps the placeholder tiers for them and wires each waitlist plan's join form.
// When the API fails or does not know the product, the placeholder tiers stay as they are.

export interface PriceView { minor: number; currency: string }
export interface PlanView {
  code: string;
  name: string;
  description: string;
  price: PriceView;
  interval: "MONTH" | "YEAR" | "LIFETIME" | "NONE";
  features: string[];
  parameters: Record<string, string>;
  waitlist: boolean;
}

const HTTP_NOT_FOUND = 404;
const HTTP_BAD_REQUEST = 400;
const HTTP_TOO_MANY = 429;
const HTTP_OK_MIN = 200;
const HTTP_OK_MAX = 299;
const DECIMAL = 10;

const INTERVAL_TEXT: Record<PlanView["interval"], string> = { MONTH: "per month", YEAR: "per year", LIFETIME: "one-time", NONE: "forever" };

const isOk = (code: number | null): code is number => code != null && code >= HTTP_OK_MIN && code <= HTTP_OK_MAX;

export async function initPlansWidget(): Promise<void> {
  const section = document.querySelector<HTMLElement>("[data-plans][data-api]");
  const slug = section?.dataset.plans;
  if (!section || !slug) return;
  const base = (section.dataset.api ?? "").replace(/\/+$/, "");
  let plans: PlanView[] | null = null;
  try {
    const res = await fetch(`${base}/v1/projects/${encodeURIComponent(slug)}/plans`, { headers: { Accept: "application/json" } });
    // 404: the backend does not sell this product; the placeholders are the right answer then.
    if (res.status === HTTP_NOT_FOUND) plans = [];
    else if (res.ok) plans = ((await res.json()) as { plans: PlanView[] }).plans;
    else throw new Error(`HTTP ${res.status}`);
  } catch (e) {
    console.warn(`plans: ${(e as Error).message}`);
  }
  if (!plans || plans.length === 0) return;
  try { render(section, base, slug, plans); } catch (e) { console.warn(`plans: ${(e as Error).message}`); }
}

function render(section: HTMLElement, base: string, slug: string, plans: PlanView[]): void {
  const template = section.querySelector<HTMLTemplateElement>("[data-plan-tpl]")!;
  const grid = section.querySelector<HTMLElement>("[data-plans-grid]")!;
  // Every card is built before the page changes, so a bad plan leaves the placeholders whole.
  const cards = plans.map((p) => card(template, base, slug, p));
  const featured = plans.findIndex((p) => p.price.minor > 0);
  if (featured >= 0) cards[featured].classList.add("tier--featured");
  grid.className = cards.length === 1 ? "grid pricing-pair pricing-pair--free" : cards.length === 2 ? "grid pricing-pair grid--2" : "grid grid--3";
  grid.textContent = "";
  for (const c of cards) grid.appendChild(c);
  for (const el of Array.from(section.querySelectorAll("[data-plans-placeholder]"))) el.remove();
  section.setAttribute("data-plans-ready", "");
}

function card(template: HTMLTemplateElement, base: string, slug: string, plan: PlanView): HTMLElement {
  const el = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
  const part = (name: string) => {
    const found = el.querySelector<HTMLElement>(`[data-plan-${name}]`);
    if (!found) throw new Error(`missing [data-plan-${name}]`);
    return found;
  };
  const titleId = `plan-${plan.code}`;
  el.setAttribute("aria-labelledby", titleId);
  el.dataset.plan = plan.code;
  const name = part("name"); name.id = titleId; name.textContent = plan.name;
  part("price").textContent = money(plan.price);
  part("interval").textContent = INTERVAL_TEXT[plan.interval];
  const desc = part("desc");
  if (plan.description.trim() === "") desc.remove(); else desc.textContent = plan.description;

  const list = part("features");
  const row = part("feature").parentElement!;
  const lines = [...plan.features.map(label), ...Object.entries(plan.parameters ?? {}).map(([k, v]) => `${label(k)}: ${v}`)];
  for (const text of lines) {
    const li = row.cloneNode(true) as HTMLElement;
    li.querySelector<HTMLElement>("[data-plan-feature]")!.textContent = text;
    list.appendChild(li);
  }
  row.remove();
  if (lines.length === 0) list.remove();

  if (!plan.waitlist) part("badge").remove();
  const form = part("join") as HTMLFormElement;
  const install = part("install");
  if (plan.waitlist) { install.remove(); join(form, base, slug, plan); }
  else if (plan.price.minor === 0) form.remove();
  else { form.remove(); install.remove(); }
  return el;
}

/** Feature and parameter codes (`team_sync`, `devices`) as display text. */
export function label(code: string): string {
  const s = code.split("_").join(" ").split("-").join(" ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Minor units as localized money, without ".00" for whole amounts. */
export function money(price: PriceView): string {
  const options = { style: "currency", currency: price.currency, trailingZeroDisplay: "stripIfInteger" } as Intl.NumberFormatOptions;
  const format = new Intl.NumberFormat("en", options);
  const digits = format.resolvedOptions().maximumFractionDigits ?? 0;
  let amount = price.minor;
  for (let i = 0; i < digits; i++) amount /= DECIMAL;
  return format.format(amount);
}

function join(form: HTMLFormElement, base: string, slug: string, plan: PlanView): void {
  const email = form.querySelector("input")!;
  const button = form.querySelector("button")!;
  const status = form.querySelector<HTMLElement>("[role=status]")!;
  email.setAttribute("aria-label", `Email for the ${plan.name} wishlist`);
  // The browser checks `required` and `type=email` before it fires submit.
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = "Sending…";
    void (async () => {
      let code: number | null = null;
      try {
        const res = await fetch(`${base}/v1/projects/${encodeURIComponent(slug)}/waitlist`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ email: email.value.trim() }),
        });
        code = res.status;
      } catch { code = null; }
      status.textContent = isOk(code) ? `You are on the ${plan.name} wishlist. We will tell you when it goes on sale.`
        : code === HTTP_BAD_REQUEST ? "Enter a valid email address."
        : code === HTTP_NOT_FOUND ? "This wishlist is closed."
        : code === HTTP_TOO_MANY ? "Too many tries. Wait a minute and try again."
        : "The wishlist cannot be reached right now. Try again later.";
      if (isOk(code)) { email.disabled = true; form.dataset.joined = ""; } else button.disabled = false;
    })();
  });
}
