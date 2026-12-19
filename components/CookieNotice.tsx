"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { META_PIXEL_ID, readConsent, saveConsent } from "@/lib/metaPixel";
import { Button } from "./Button";

/**
 * Aviso de cookies. Sin píxel configurado es solo informativo (el sitio usa almacenamiento necesario: carrito).
 * Con el píxel de Meta configurado (NEXT_PUBLIC_META_PIXEL_ID) se pide consentimiento ANTES de activarlo:
 * "Aceptar" lo carga; "Solo necesarias" no carga nada de Meta.
 */
export function CookieNotice() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(readConsent() === null);
  }, []);

  if (!show) return null;

  function choose(v: "all" | "necessary") {
    saveConsent(v);
    setShow(false);
  }

  return (
    <div role="region" aria-label="Aviso de cookies" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface">
      <div className="container-x flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="label normal-case tracking-normal text-star">
          {META_PIXEL_ID
            ? "Usamos almacenamiento local para recordar tu carrito y, si aceptás, cookies de Meta para medir y mejorar nuestra publicidad. "
            : "Usamos almacenamiento local solo para recordar tu carrito. No usamos cookies de publicidad ni de seguimiento. "}
          <Link href="/legal/cookies" className="text-paper underline underline-offset-4">Más info</Link>
        </p>
        <div className="flex shrink-0 gap-3 self-start sm:self-auto">
          {META_PIXEL_ID && <Button onClick={() => choose("necessary")} variant="secondary" ringOn="surface">Solo necesarias</Button>}
          <Button onClick={() => choose("all")} ringOn="surface">{META_PIXEL_ID ? "Aceptar" : "Entendido"}</Button>
        </div>
      </div>
    </div>
  );
}
