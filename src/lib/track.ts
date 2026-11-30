declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const INTERNAL_KEY = "slocal_internal";

/** True solo en el dominio de producción y fuera de /admin. */
export function isProdHost(): boolean {
  if (typeof window === "undefined") return false;
  const { hostname, pathname } = window.location;
  return (
    (hostname === "slocal.es" || hostname === "www.slocal.es") &&
    !pathname.startsWith("/admin")
  );
}

/** Lee ?interno=1|0 y marca o desmarca este navegador como tráfico interno. */
export function syncInternalFlag(): void {
  try {
    const value = new URLSearchParams(window.location.search).get("interno");
    if (value === "1") localStorage.setItem(INTERNAL_KEY, "1");
    else if (value === "0") localStorage.removeItem(INTERNAL_KEY);
  } catch {
    // sin acceso a localStorage o a window: no hacemos nada
  }
}

export function isInternal(): boolean {
  try {
    return localStorage.getItem(INTERNAL_KEY) === "1";
  } catch {
    return false;
  }
}

export function track(event: string, params: Record<string, unknown> = {}): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}

const ATTR_KEY = "slocal_attr";
const FIRST_ATTR_KEY = "slocal_first_attr";
const ATTR_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
] as const;
const OWN_HOSTS = ["slocal.es", "www.slocal.es"];
const SEARCH_ENGINES: Array<[string, string]> = [
  ["google.", "google"],
  ["bing.", "bing"],
  ["duckduckgo.", "duckduckgo"],
  ["yahoo.", "yahoo"],
  ["ecosia.", "ecosia"],
];

type Attribution = Partial<Record<(typeof ATTR_PARAMS)[number], string>> & {
  landing?: string;
  referrer?: string;
  ts?: string;
};

function hostnameOf(url: string | undefined): string {
  if (!url) return "";
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

/** Guarda el origen de la visita actual (sesión) y de la primera visita (navegador). */
export function captureAttribution(): void {
  try {
    const search = new URLSearchParams(window.location.search);
    const fromUrl: Attribution = {};
    let hasParam = false;
    for (const key of ATTR_PARAMS) {
      const value = search.get(key) ?? "";
      fromUrl[key] = value;
      if (value) hasParam = true;
    }

    const needsSession = !sessionStorage.getItem(ATTR_KEY) || hasParam;
    const needsFirst = !localStorage.getItem(FIRST_ATTR_KEY);
    if (!needsSession && !needsFirst) return;

    const refHost = hostnameOf(document.referrer);
    const json = JSON.stringify({
      ...fromUrl,
      landing: window.location.pathname + window.location.search,
      referrer: refHost && !OWN_HOSTS.includes(refHost) ? document.referrer : "",
      ts: new Date().toISOString(),
    } satisfies Attribution);

    if (needsSession) sessionStorage.setItem(ATTR_KEY, json);
    if (needsFirst) localStorage.setItem(FIRST_ATTR_KEY, json);
  } catch {
    // sin acceso a storage o a window: no hacemos nada
  }
}

function readAttribution(raw: string | null): Attribution {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Attribution) : {};
  } catch {
    return {};
  }
}

function sourceMedium(attr: Attribution): string {
  if (attr.utm_source || attr.utm_medium) {
    return `${attr.utm_source || "-"} / ${attr.utm_medium || "-"}`;
  }
  if (attr.gclid) return "google / cpc";
  const host = hostnameOf(attr.referrer);
  if (host) {
    const engine = SEARCH_ENGINES.find(([needle]) => host.includes(needle));
    return engine ? `${engine[1]} / organic` : `${host} / referral`;
  }
  return "(directo) / (none)";
}

function formatDate(ts: string | undefined): string {
  if (!ts) return "-";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "-";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** Texto con el origen del lead para adjuntar a los formularios. Nunca lanza error. */
export function getAttributionText(): string {
  try {
    const current = readAttribution(sessionStorage.getItem(ATTR_KEY));
    const first = readAttribution(localStorage.getItem(FIRST_ATTR_KEY));
    const hasCurrent = Object.keys(current).length > 0;
    const hasFirst = Object.keys(first).length > 0;
    return [
      `Fuente / medio: ${hasCurrent ? sourceMedium(current) : "-"}`,
      `Campaña: ${current.utm_campaign || "-"}`,
      `Página de entrada: ${current.landing || "-"}`,
      `Página del formulario: ${window.location.pathname || "-"}`,
      `Referente: ${current.referrer || "-"}`,
      `gclid: ${current.gclid || "-"}`,
      `Primera visita: ${
        hasFirst
          ? `${formatDate(first.ts)} · ${sourceMedium(first)} · ${first.landing || "-"}`
          : "-"
      }`,
    ].join("\n");
  } catch {
    return "-";
  }
}
