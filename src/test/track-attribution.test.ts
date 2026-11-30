// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { captureAttribution, getAttributionText } from "@/lib/track";

function visit(url: string, referrer = "") {
  window.history.replaceState({}, "", url);
  Object.defineProperty(document, "referrer", { value: referrer, configurable: true });
  captureAttribution();
}

describe("origen del lead", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  it("usa los utm cuando existen", () => {
    visit("/seo-local-sevilla?utm_source=newsletter&utm_medium=email&utm_campaign=nov");
    const text = getAttributionText();
    expect(text).toContain("Fuente / medio: newsletter / email");
    expect(text).toContain("Campaña: nov");
    expect(text).toContain("Página de entrada: /seo-local-sevilla?utm_source=newsletter");
  });

  it("gclid sin utm es google / cpc", () => {
    visit("/?gclid=abc123");
    const text = getAttributionText();
    expect(text).toContain("Fuente / medio: google / cpc");
    expect(text).toContain("gclid: abc123");
  });

  it("un buscador como referente es organic", () => {
    visit("/", "https://www.bing.com/search?q=seo");
    expect(getAttributionText()).toContain("Fuente / medio: bing / organic");
  });

  it("otro referente es referral", () => {
    visit("/", "https://ejemplo.com/post");
    expect(getAttributionText()).toContain("Fuente / medio: ejemplo.com / referral");
  });

  it("sin nada es directo y el referente propio se ignora", () => {
    visit("/", "https://www.slocal.es/blog");
    const text = getAttributionText();
    expect(text).toContain("Fuente / medio: (directo) / (none)");
    expect(text).toContain("Referente: -");
    expect(text).toContain("Campaña: -");
  });

  it("no sobrescribe la primera visita ni la sesión sin parámetros nuevos", () => {
    visit("/?utm_source=a&utm_medium=b");
    visit("/contacto");
    let text = getAttributionText();
    expect(text).toContain("Fuente / medio: a / b");
    expect(text).toContain("Página del formulario: /contacto");
    visit("/blog?gclid=zzz");
    text = getAttributionText();
    expect(text).toContain("Fuente / medio: google / cpc");
    expect(text).toMatch(/Primera visita: \d{2}\/\d{2}\/\d{4} · a \/ b · \/\?utm_source=a&utm_medium=b/);
  });
});
