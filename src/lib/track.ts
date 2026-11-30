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
