"use client";

import { useEffect } from "react";
import { PURCHASE_KEY, track } from "@/lib/metaPixel";

/** Informa un evento al píxel una vez, al mostrarse. (Sin consentimiento o sin ID, no hace nada.) */
export function TrackOnMount({ event, params }: { event: string; params?: Record<string, unknown> }) {
  const key = JSON.stringify(params ?? null);
  useEffect(() => {
    // El píxel se carga después de aceptar el aviso: se espera un instante a que esté listo.
    const t = setTimeout(() => track(event, params), 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, key]);
  return null;
}

/** Al volver de un pago aprobado: informa la compra con lo que se guardó al ir a pagar. */
export function TrackPurchase() {
  useEffect(() => {
    let data: { value: number; eventId?: string; contents: { id: string; quantity: number }[] } | null = null;
    try {
      const raw = sessionStorage.getItem(PURCHASE_KEY);
      if (raw) data = JSON.parse(raw);
      sessionStorage.removeItem(PURCHASE_KEY);
    } catch {}
    if (!data || !(data.value > 0)) return;
    const t = setTimeout(
      () => track("Purchase", { value: data!.value, currency: "ARS", content_type: "product", contents: data!.contents }, data!.eventId),
      600,
    );
    return () => clearTimeout(t);
  }, []);
  return null;
}
