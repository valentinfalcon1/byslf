import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/LegalPage";
import { META_PIXEL_ID } from "@/lib/metaPixel";

export const metadata: Metadata = { title: "Política de cookies" };

export default function Cookies() {
  return (
    <LegalPage title="Política de cookies">
      <LegalSection title="Qué usamos hoy">
        {META_PIXEL_ID ? (
          <p>Este sitio usa almacenamiento local de tu navegador, necesario para que funcione, y —solo si lo aceptás en el aviso— el píxel de Meta (ver más abajo). Sin tu aceptación no cargamos nada de Meta.</p>
        ) : (
          <p>Este sitio usa solo almacenamiento local de tu navegador, necesario para que funcione. No usamos cookies de publicidad, ni de seguimiento, ni herramientas de analítica.</p>
        )}
        <ul>
          <li><strong>byslf-cart</strong>: recuerda los productos de tu carrito para que no lo pierdas si recargás la página.</li>
          <li><strong>byslf-cookie-notice</strong>: recuerda tu elección en el aviso de cookies, para no mostrártelo de nuevo.</li>
        </ul>
        <p>Las tipografías se sirven desde nuestro propio sitio, sin pedirlas a terceros.</p>
      </LegalSection>

      {META_PIXEL_ID && (
        <LegalSection title="Publicidad: píxel de Meta (solo si aceptás)">
          <p>
            Si tocás &ldquo;Aceptar&rdquo; en el aviso, cargamos el píxel de Meta (Facebook e Instagram). Meta recibe datos de tu navegación en este sitio (páginas que ves, productos que mirás o agregás al carrito,
            inicio y finalización de una compra con su monto) y puede guardar cookies en tu navegador. Lo usamos para medir nuestra publicidad y mostrar anuncios a personas interesadas en BYSLF.
            Además, cuando completás una compra con Mercado Pago, desde nuestro servidor le informamos la compra a Meta (monto, productos y tus datos de contacto cifrados, no en texto legible) para medir los anuncios. Si elegís &ldquo;Solo necesarias&rdquo; no se carga el píxel y no le mandamos nada a Meta. Podés cambiar de decisión borrando los datos del sitio en tu navegador: el aviso vuelve a aparecer.
          </p>
        </LegalSection>
      )}

      <LegalSection title="Terceros">
        <p>
          Cuando hacés clic en pagar, pasás a Mercado Pago, que tiene su propio sitio y sus propias cookies, regidas por su política. Nuestro proveedor de alojamiento puede registrar datos técnicos de cada visita
          (como la dirección IP) en sus registros de servidor, por seguridad y funcionamiento.
        </p>
      </LegalSection>

      <LegalSection title="Cómo borrarlos">
        <p>Podés borrar el almacenamiento del sitio desde la configuración de tu navegador (&ldquo;Borrar datos de navegación&rdquo; o &ldquo;Datos de sitios&rdquo;). Si lo hacés, se vacía tu carrito.</p>
      </LegalSection>

      <LegalSection title="Si esto cambia">
        <p>Si incorporamos otras herramientas de analítica o publicidad, lo vamos a informar acá y te vamos a pedir tu consentimiento antes de activarlas. Más datos en la <Link href="/legal/privacidad">Política de privacidad</Link>.</p>
      </LegalSection>
    </LegalPage>
  );
}
