import { SOCIAL } from "@/lib/site";

/** Pago por transferencia: datos y ayudantes compartidos entre el formulario (navegador) y el servidor. */

/** Descuento por pagar con transferencia (en %). El precio de lista es el de tarjeta / Mercado Pago. */
export const TRANSFER_DISCOUNT_PCT = 10;

/** Precios con transferencia que se fijan a mano (precio de tarjeta → precio con transferencia), en vez del 10% exacto. */
const TRANSFER_PRICE_OVERRIDES: Record<number, number> = {
  44500: 40000, // remeras: el 10% daría $40.050; se cobra redondo
};

/** Precio con transferencia de un producto de precio `price`: el fijado a mano si existe; si no, el descuento redondeado al peso. */
/** Cartel de cuotas (con tarjeta, vía Mercado Pago). Las cuotas sin interés se activan en la cuenta de Mercado Pago: si se desactivan, sacar este texto. */
export const INSTALLMENTS_LABEL = "2 cuotas sin interés";

export const transferPrice = (price: number): number => TRANSFER_PRICE_OVERRIDES[price] ?? Math.round((price * (100 - TRANSFER_DISCOUNT_PCT)) / 100);

/** Cuánto tiempo se le guarda el stock a quien elige pagar por transferencia. */
export const TRANSFER_RESERVE_MINUTES = 24 * 60;

/** Datos de la cuenta a la que transfiere el cliente. Completalos antes de lanzar. */
export const TRANSFER_ACCOUNT = {
  holder: "Valentin Falcon Pfister",
  bank: "Naranja X",
  cbu: "4530000800015827207280",
  alias: "valfal1",
};

/** Usuario de Instagram (sin @) al que el cliente manda el comprobante. */
export const INSTAGRAM_USER: string = SOCIAL.instagram.user;

/** Link para abrir el chat con la cuenta, o null mientras el usuario siga siendo un placeholder. */
export const instagramChatUrl = (user: string = INSTAGRAM_USER): string | null =>
  /^[A-Za-z0-9._]{1,30}$/.test(user) ? `https://ig.me/m/${user}` : null;

/** Código corto para poner en el concepto de la transferencia y reconocer el pedido. */
export const orderCode = (orderId: string): string => `BYSLF-${orderId.slice(0, 8).toUpperCase()}`;
