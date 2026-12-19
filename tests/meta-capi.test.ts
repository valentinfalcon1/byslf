import { createHash } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sha = (v: string) => createHash("sha256").update(v).digest("hex");
const fetchMock = vi.fn();

beforeEach(() => {
  vi.resetModules();
  fetchMock.mockReset().mockResolvedValue(new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "123456789012345");
  vi.stubEnv("META_CAPI_TOKEN", "token-de-prueba");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.byslf.com.ar");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const shipping = { name: "Ana", lastname: "Pérez", email: "Ana@Mail.com ", areaCode: "351", phone: "5551234", zip: "5000" };
const args = (ctx: unknown) => ({ ctx: ctx as never, value: 44500, shipping, items: [{ slug: "producto-01", qty: 1 }] });

describe("parseMetaContext", () => {
  it("sin consentimiento o mal armado devuelve null", async () => {
    const { parseMetaContext } = await import("@/lib/server/metaCapi");
    expect(parseMetaContext(undefined, "1.1.1.1", "ua")).toBeNull();
    expect(parseMetaContext({ consent: false, eventId: "abcdefgh" }, "1.1.1.1", "ua")).toBeNull();
    expect(parseMetaContext({ consent: true, eventId: "x" }, "1.1.1.1", "ua")).toBeNull();
    expect(parseMetaContext({ consent: "true", eventId: "abcdefgh" }, "1.1.1.1", "ua")).toBeNull();
  });
  it("con consentimiento arma el contexto y descarta cookies raras", async () => {
    const { parseMetaContext } = await import("@/lib/server/metaCapi");
    const c = parseMetaContext({ consent: true, eventId: "abcd-1234-efgh", fbp: "fb.1.123.456", fbc: "<script>" }, "1.1.1.1", "Mozilla");
    expect(c).toEqual({ eventId: "abcd-1234-efgh", fbp: "fb.1.123.456", fbc: undefined, ip: "1.1.1.1", ua: "Mozilla" });
  });
});

describe("sendCapiPurchase", () => {
  it("sin consentimiento no manda nada a Meta", async () => {
    const { sendCapiPurchase } = await import("@/lib/server/metaCapi");
    expect(await sendCapiPurchase(args(null))).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sin token no manda nada", async () => {
    vi.stubEnv("META_CAPI_TOKEN", "");
    const { sendCapiPurchase } = await import("@/lib/server/metaCapi");
    expect(await sendCapiPurchase(args({ eventId: "abcd-1234" }))).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("con consentimiento manda la compra con datos cifrados y el mismo event_id", async () => {
    const { sendCapiPurchase } = await import("@/lib/server/metaCapi");
    expect(await sendCapiPurchase(args({ eventId: "abcd-1234", fbp: "fb.1.1.1", ip: "1.1.1.1", ua: "Mozilla" }))).toBe(true);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://graph.facebook.com/v21.0/123456789012345/events");
    expect(String(url)).not.toContain("token");
    const body = JSON.parse(init.body);
    const ev = body.data[0];
    expect(body.access_token).toBe("token-de-prueba");
    expect(ev).toMatchObject({ event_name: "Purchase", event_id: "abcd-1234", action_source: "website" });
    expect(ev.custom_data).toMatchObject({ value: 44500, currency: "ARS" });
    expect(ev.user_data.em).toEqual([sha("ana@mail.com")]);
    expect(ev.user_data.ph).toEqual([sha("5493515551234")]);
    expect(JSON.stringify(ev)).not.toContain("ana@mail.com");
  });

  it("si Meta falla o se cae, no lanza", async () => {
    const { sendCapiPurchase } = await import("@/lib/server/metaCapi");
    fetchMock.mockRejectedValueOnce(new Error("red"));
    expect(await sendCapiPurchase(args({ eventId: "abcd-1234" }))).toBe(false);
  });
});
