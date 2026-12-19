"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CONSENT_EVENT, META_PIXEL_ID, loadPixel, readConsent, track } from "@/lib/metaPixel";

/** Carga el píxel de Meta solo con ID configurado y consentimiento de publicidad; informa cada página vista. */
export function MetaPixel() {
  const pathname = usePathname();
  const [on, setOn] = useState(false);

  useEffect(() => {
    const id = META_PIXEL_ID;
    if (!id) return;
    const sync = () => {
      if (readConsent() === "all") {
        loadPixel(id);
        setOn(true);
      }
    };
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    return () => window.removeEventListener(CONSENT_EVENT, sync);
  }, []);

  useEffect(() => {
    if (on) track("PageView");
  }, [on, pathname]);

  return null;
}
