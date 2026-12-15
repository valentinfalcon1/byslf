// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import type { Product } from "@/data/products";
import { getProducts } from "@/data/products";
import { CartProvider } from "@/components/cart/CartProvider";
import { ProductDetail } from "@/components/ProductDetail";

/** Cada prenda muestra su imagen de talles (bermuda y remeras) y avisa que pueden variar 1 o 2 cm. */

beforeAll(() => {
  // jsdom no implementa <dialog>: alcanza con que exista el elemento.
  HTMLDialogElement.prototype.showModal ??= function () {};
  HTMLDialogElement.prototype.close ??= function () {};
});
afterEach(cleanup);

const show = (p: Product) => render(<CartProvider><ProductDetail product={p} /></CartProvider>);

describe("guía de talles por producto", () => {
  it.each([
    ["producto-01", "/img/guia/remeras.png", /remeras.*S: ancho 49, largo 69/],
    ["producto-02", "/img/guia/remeras.png", /remeras.*M: ancho 51, largo 71/],
    ["producto-03", "/img/guia/bermuda.png", /bermudas.*L: ancho 39, largo 72/],
  ])("%s usa su imagen de talles y avisa que pueden variar 1 o 2 cm", async (slug, image, alt) => {
    const p = (await getProducts()).find((x) => x.slug === slug)!;
    expect(p.sizeGuide?.image).toBe(image);
    show(p);
    expect(screen.getAllByAltText(alt).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Los talles pueden variar 1 o 2 cm.").length).toBeGreaterThan(0);
    expect(document.querySelector("table")).toBeNull();
  });

  it("un producto sin imagen de talles sigue con la tabla genérica", async () => {
    const base = (await getProducts())[0];
    show({ ...base, sizeGuide: undefined });
    expect(document.querySelector("table")).not.toBeNull();
  });
});
