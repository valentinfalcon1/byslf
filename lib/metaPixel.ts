/**
 * Píxel de Meta (Facebook/Instagram Ads). Solo se activa si:
 *  1) está cargado NEXT_PUBLIC_META_PIXEL_ID (el ID es público, no es un secreto), y
 *  2) la persona aceptó las cookies de publicidad en el aviso (consentimiento previo).
 * Sin eso, no se carga nada de Meta.
 */
export const META_PIXEL_ID: string | null = /^\d{8,20}$/.test(process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "") ? (process.env.NEXT_PUBLIC_META_PIXEL_ID as string) : null;

export const CONSENT_KEY = "byslf-cookie-notice";
export const CONSENT_EVENT = "byslf-consent";
/** "all" = aceptó publicidad; "necessary" = solo lo necesario; "1" = aviso viejo (sin publicidad). */
export type Consent = "all" | "necessary" | null;

export function readConsent(): Consent {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "all" ? "all" : v ? "necessary" : null;
  } catch {
    return null;
  }
}

export function saveConsent(v: "all" | "necessary") {
  try { localStorage.setItem(CONSENT_KEY, v); } catch {}
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

type Fbq = (...args: unknown[]) => void;
declare global { interface Window { fbq?: Fbq; _fbq?: Fbq } }

/** Manda un evento al píxel. No hace nada si el píxel no está cargado (sin ID o sin consentimiento). */
export function track(event: string, params?: Record<string, unknown>, eventId?: string) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  try { if (eventId) window.fbq("track", event, params, { eventID: eventId }); else window.fbq("track", event, params); } catch {}
}

/** Carga el script oficial de Meta y lo inicia (una sola vez). */
export function loadPixel(id: string) {
  if (typeof window === "undefined" || window.fbq) return;
  const fbq = function (...args: unknown[]) {
    (fbq as unknown as { queue: unknown[] }).queue.push(args);
  } as unknown as Fbq & { queue: unknown[]; loaded: boolean; version: string };
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = "2.0";
  window.fbq = fbq;
  window._fbq = fbq;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(s);
  window.fbq("init", id);
}

/** Datos de la compra que se guardan al ir a pagar, para informar el Purchase al volver (Mercado Pago no devuelve el monto). */
export const PURCHASE_KEY = "byslf-last-purchase";

function cookie(name: string): string | undefined {
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : undefined;
}

/** Bloque que se manda con el pedido para la API de conversiones: solo existe si la persona aceptó la publicidad. */
export function purchaseMeta(): { consent: true; eventId: string; fbp?: string; fbc?: string } | null {
  if (!META_PIXEL_ID || readConsent() !== "all") return null;
  return { consent: true, eventId: crypto.randomUUID(), fbp: cookie("_fbp"), fbc: cookie("_fbc") };
}
