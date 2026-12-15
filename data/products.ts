/**
 * Fuente temporal de productos. Todo lo comercial (nombres, precios) es placeholder.
 * Cuando se conecte Shopify / Tiendanube, reemplazar `getProducts` / `getProduct`
 * por llamadas a la API manteniendo el tipo `Product`: ninguna página lee el array directo.
 */

export type Category = "buzos" | "remeras" | "pantalones" | "accesorios";

export type Color = { name: string; hex: string };

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  /** Precio en ARS. `null` = todavía sin definir → se muestra [PRECIO]. */
  price: number | null;
  tag?: string;
  colors: Color[];
  sizes: string[];
  /** Primera imagen = principal. Si hay más fotos del producto, se suman acá y aparecen como miniaturas. */
  images: string[];
  /** Imagen de la tabla de talles (con su descripción en texto). Si está, reemplaza a la tabla genérica. */
  sizeGuide?: { image: string; alt: string };
  /** Texto corto debajo de la galería (ej. qué talle usan los modelos de las fotos). */
  modelNote?: string;
  /** Qué parte de las fotos 2 en adelante se ve en el marco cuadrado (object-position de CSS, ej. "50% 30%"). */
  modelFocus?: string;
};

export const CATEGORIES: { value: Category | "todo"; label: string }[] = [
  { value: "todo", label: "Todo" },
  { value: "buzos", label: "Buzos" },
  { value: "remeras", label: "Remeras" },
  { value: "pantalones", label: "Pantalones" },
  { value: "accesorios", label: "Accesorios" },
];

export const SIZES = ["S", "M", "L"];

/** Cada artículo viene en un solo color. */
const NEGRO: Color[] = [{ name: "Negro", hex: "#191919" }];
const GRIS_TOPO: Color[] = [{ name: "Gris topo", hex: "#3e3a3b" }]; // tomado de la foto del producto

const REMERA_TALLES = { image: "/img/guia/remeras.png", alt: "Tabla de talles de remeras en centímetros. S: ancho 49, largo 69. M: ancho 51, largo 71. L: ancho 53, largo 72." };
const BERMUDA_TALLES = { image: "/img/guia/bermuda.png", alt: "Tabla de talles de bermudas en centímetros. S: ancho 30, largo 62. M: ancho 35, largo 66. L: ancho 39, largo 72." };

const REMERA_MODELOS = "Tomás mide 1.84 y usa talle L. Micaela mide 1.58 y usa talle M.";

const img = (name: string) => `/img/products/${name}.jpg`;

export const products: Product[] = [
  { id: "p01", slug: "producto-01", name: "Byslf patch negra", category: "remeras", price: 44500, tag: "Drop 001", colors: NEGRO, sizes: SIZES, images: [img("byslf-patch-negra"), img("remeras-modelos")], sizeGuide: REMERA_TALLES, modelNote: REMERA_MODELOS, modelFocus: "50% 20%" },
  { id: "p02", slug: "producto-02", name: "Byslf patch gris topo", category: "remeras", price: 44500, tag: "Drop 001", colors: GRIS_TOPO, sizes: SIZES, images: [img("byslf-patch-gris-topo"), img("remeras-modelos")], sizeGuide: REMERA_TALLES, modelNote: REMERA_MODELOS, modelFocus: "50% 20%" },
  { id: "p03", slug: "producto-03", name: "Bermuda ID negra", category: "pantalones", price: 65000, tag: "Drop 001", colors: NEGRO, sizes: SIZES, images: [img("bermuda-id-negra"), img("bermuda-id-negra-modelos")], sizeGuide: BERMUDA_TALLES, modelNote: "Tomás mide 1.84 y usa talle M. Micaela mide 1.58 y usa talle S.", modelFocus: "50% 32%" },
];

/**
 * SOLO PARA PROBAR: con DEV_TEST_PRICE=1000 en .env.local, TODOS los productos quedan a $1000 para poder
 * hacer una compra de prueba con Mercado Pago (que no deja pagar montos grandes de prueba). Se ignora por completo en producción.
 */
function withTestPrice(p: Product): Product {
  const test = Number(process.env.DEV_TEST_PRICE);
  if (process.env.NODE_ENV === "production" || !Number.isFinite(test) || test <= 0) return p;
  return { ...p, price: test };
}

export async function getProducts(): Promise<Product[]> {
  return products.map(withTestPrice);
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  const p = products.find((x) => x.slug === slug);
  return p && withTestPrice(p);
}
