import "server-only";
import { createHash } from "node:crypto";
import { META_PIXEL_ID } from "@/lib/metaPixel";
import type { Shipping } from "@/lib/shipping";
import { siteUrl } from "./security";

/**
 * API de conversiones de Meta: informa la compra desde el servidor (no depende del navegador ni de bloqueadores).
 * SOLO se manda si la persona aceptó las cookies de publicidad al comprar (el navegador lo avisa en el pedido):
 * sin ese consentimiento no se le manda nada a Meta, ni desde el navegador ni desde acá.
 * Necesita META_CAPI_TOKEN (secreto, solo servidor, nunca NEXT_PUBLIC_) y el ID del píxel. META_TEST_EVENT_CODE es opcional (pruebas).
 */
export type MetaContext = { eventId: string; fbp?: string; fbc?: string; ip?: string; ua?: string };

const sha = (v: string) => createHash("sha256").update(v.trim().toLowerCase()).digest("hex");
const digits = (v: string | undefined) => (v ?? "").replace(/\D/g, "");

/** Valida el bloque que manda el navegador (no es de fiar): devuelve null si no hay consentimiento o viene mal armado. */
export function parseMetaContext(raw: unknown, ip: string | undefined, ua: string | undefined): MetaContext | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (r.consent !== true || typeof r.eventId !== "string" || !/^[\w-]{8,64}$/.test(r.eventId)) return null;
  const cookie = (v: unknown) => (typeof v === "string" && /^[\w.\-]{1,200}$/.test(v) ? v : undefined);
  return { eventId: r.eventId, fbp: cookie(r.fbp), fbc: cookie(r.fbc), ip, ua: ua?.slice(0, 300) };
}

export async function sendCapiPurchase(input: {
  ctx: MetaContext | null | undefined;
  value: number;
  shipping: Partial<Shipping>;
  items: { slug: string; qty: number }[];
}): Promise<boolean> {
  const token = process.env.META_CAPI_TOKEN;
  if (!input.ctx || !META_PIXEL_ID || !token || !(input.value > 0)) return false;
  const s = input.shipping;
  const phone = s.phone ? `549${digits(s.areaCode)}${digits(s.phone)}` : "";
  const user: Record<string, unknown> = {
    em: s.email ? [sha(s.email)] : undefined,
    ph: phone.length >= 11 ? [sha(phone)] : undefined,
    fn: s.name ? [sha(s.name)] : undefined,
    ln: s.lastname ? [sha(s.lastname)] : undefined,
    zp: s.zip ? [sha(s.zip)] : undefined,
    country: [sha("ar")],
    client_ip_address: input.ctx.ip,
    client_user_agent: input.ctx.ua,
    fbp: input.ctx.fbp,
    fbc: input.ctx.fbc,
  };
  const body = {
    access_token: token,
    ...(process.env.META_TEST_EVENT_CODE ? { test_event_code: process.env.META_TEST_EVENT_CODE } : {}),
    data: [{
      event_name: "Purchase",
      event_time: Math.floor(Date.now() / 1000),
      event_id: input.ctx.eventId, // el mismo que usa el navegador: Meta no cuenta la compra dos veces
      action_source: "website",
      event_source_url: `${siteUrl()}/checkout/success`,
      user_data: user,
      custom_data: {
        value: input.value,
        currency: "ARS",
        content_type: "product",
        content_ids: input.items.map((i) => i.slug),
        contents: input.items.map((i) => ({ id: i.slug, quantity: i.qty })),
      },
    }],
  };
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${META_PIXEL_ID}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("[meta-capi]", res.status);
    return res.ok;
  } catch (e) {
    console.error("[meta-capi] no se pudo informar la compra", e instanceof Error ? e.message : "error");
    return false;
  }
}
