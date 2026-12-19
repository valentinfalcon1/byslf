// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  localStorage.clear();
  delete (window as { fbq?: unknown }).fbq;
  document.head.querySelectorAll("script[src*='fbevents']").forEach((s) => s.remove());
  vi.resetModules();
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

async function setup(id?: string) {
  if (id) vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", id);
  const { CookieNotice } = await import("@/components/CookieNotice");
  const { MetaPixel } = await import("@/components/MetaPixel");
  vi.doMock("next/navigation", () => ({ usePathname: () => "/" }));
  render(<><CookieNotice /><MetaPixel /></>);
}
const pixelScript = () => document.head.querySelector("script[src*='fbevents']");

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

describe("píxel de Meta", () => {
  it("sin ID configurado no se carga nunca y el aviso es solo informativo", async () => {
    await setup();
    expect(screen.queryByText("Solo necesarias")).toBeNull();
    fireEvent.click(screen.getByText("Entendido"));
    expect(pixelScript()).toBeNull();
    expect(window.fbq).toBeUndefined();
  });

  it("con ID, no se carga hasta que la persona acepta", async () => {
    await setup("123456789012345");
    expect(pixelScript()).toBeNull();
    expect(screen.getByText("Solo necesarias")).toBeTruthy();
  });

  it("'Solo necesarias' no carga nada de Meta", async () => {
    await setup("123456789012345");
    fireEvent.click(screen.getByText("Solo necesarias"));
    expect(pixelScript()).toBeNull();
    expect(window.fbq).toBeUndefined();
    expect(localStorage.getItem("byslf-cookie-notice")).toBe("necessary");
  });

  it("'Aceptar' carga el píxel con el ID y manda PageView", async () => {
    await setup("123456789012345");
    fireEvent.click(screen.getByText("Aceptar"));
    expect(pixelScript()).not.toBeNull();
    const calls = ((window.fbq as unknown) as { queue: unknown[][] }).queue;
    expect(calls[0]).toEqual(["init", "123456789012345"]);
    expect(calls.some((c) => c[0] === "track" && c[1] === "PageView")).toBe(true);
  });

  it("si ya había aceptado, se carga solo al entrar", async () => {
    localStorage.setItem("byslf-cookie-notice", "all");
    await setup("123456789012345");
    expect(pixelScript()).not.toBeNull();
  });

  it("un aviso viejo ('1') cuenta como solo necesarias", async () => {
    localStorage.setItem("byslf-cookie-notice", "1");
    await setup("123456789012345");
    expect(pixelScript()).toBeNull();
  });

  it("un ID inválido se ignora", async () => {
    await setup("abc; alert(1)");
    expect(screen.queryByText("Solo necesarias")).toBeNull();
    expect(pixelScript()).toBeNull();
  });

  it("track no rompe si el píxel no está cargado", async () => {
    const { track } = await import("@/lib/metaPixel");
    expect(() => track("AddToCart", { value: 1 })).not.toThrow();
  });
});
