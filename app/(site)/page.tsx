import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/Button";
import { DropDate } from "@/components/DropDate";
import { GlobeIcon } from "@/components/icons";
import { HeroTimer } from "@/components/HeroTimer";
import { Logo } from "@/components/Logo";
import { Marquee } from "@/components/Marquee";
import { Newsletter } from "@/components/Newsletter";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { Spotlight } from "@/components/Spotlight";
import { TeaserGrid } from "@/components/TeaserGrid";
import { CATEGORIES, getProducts } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { INSTALLMENTS_LABEL, transferPrice } from "@/lib/transfer";
import { DROP_DATE, LAUNCHED, LAUNCH_LABEL, PREVIEW, SHOP_VISIBLE } from "@/lib/site";

// El lookbook se ve siempre, también con la tienda cerrada: muestra el estilo de la marca.
const LOOK = [
  { src: "poster-subte", alt: "Afiche con el logo BYSLF repetido, en una estación de subte con bancos azules", box: "aspect-[10/7]" },
  { src: "create-more", alt: "Las palabras CREATE MORE en letras negras, desenfocadas, sobre fondo claro", box: "aspect-[5/6]" },
];

// Fotos del lookbook con la bermuda (vertical 3:4), en una fila de cuatro.
const LOOK_BERMUDA = [
  { src: "bermuda-01", alt: "Modelo con campera deportiva celeste y bermuda negra BYSLF, de pie frente a un portón celeste" },
  { src: "bermuda-02", alt: "Modelo de perfil con campera deportiva celeste y la bermuda negra BYSLF" },
  { src: "bermuda-03", alt: "Modelo de frente, con campera celeste, bermuda negra BYSLF y medias blancas" },
  { src: "bermuda-04", alt: "Modelo apoyada en una baranda de escalera, con buzo gris y la bermuda negra BYSLF" },
];

// Primer vistazo: remera negra, remera gris topo y bermuda (versiones borrosas, ver scripts/make-teaser-images.mjs).
const AVANCE = ["/img/avance/01.jpg", "/img/avance/02.jpg", "/img/avance/03.jpg"];

/** Retraso de la animación de entrada (CSS puro, funciona sin JavaScript). */
const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export default async function Home() {
  const latest = (await getProducts()).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <Spotlight className="relative overflow-hidden">
        {/* Foto de fondo: ya viene borrosa; se oscurece para que el logo y los textos se lean bien. */}
        <Image src="/img/hero-bg.jpg" alt="" fill priority sizes="100vw" className="object-cover opacity-[0.16] grayscale" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/50 via-transparent to-ink" aria-hidden="true" />
        <div className="hero-glow" aria-hidden="true" />
        <div className="container-x relative flex flex-col items-center pb-10 pt-14 text-center md:pt-20">
          <p className="rise label font-bold text-star" style={delay(0.05)}>
            <span aria-hidden="true">●</span> Drop 001 — {LAUNCHED ? "Disponible ahora" : "Próximamente"}
          </p>
          <div className="pop mt-4 w-full max-w-[560px]" style={delay(0.2)}>
            <Logo variant="primary" priority className="floaty w-full" />
          </div>
          {!LAUNCHED && DROP_DATE && (
            <div className="rise" style={delay(0.4)}>
              <HeroTimer dropDate={DROP_DATE} />
            </div>
          )}
          <h1 className="rise display mt-6 text-4xl sm:text-6xl md:mt-10 md:text-7xl" style={delay(0.55)}>Create more</h1>
          <div className="rise mt-8 flex flex-wrap justify-center gap-6" style={delay(0.7)}>
            {LAUNCHED ? <Button href="/tienda" className="pulse">Ver el drop</Button> : PREVIEW ? <Button href="#drop" className="pulse">Ver las prendas</Button> : <Button href="#newsletter" className="pulse">Quiero el aviso</Button>}
            <Button href="#lookbook" variant="secondary">Lookbook</Button>
          </div>
          <div className="rise label mt-12 flex items-center gap-6 text-star" style={delay(0.85)}>
            <span>EST. 2026</span>
            <GlobeIcon aria-hidden="true" />
            <span>Córdoba / ARG</span>
          </div>
        </div>
      </Spotlight>

      <Marquee />

      {/* Primer vistazo (solo con la tienda cerrada): fecha y hora del lanzamiento + las 3 prendas, borrosas y en una sola fila. */}
      {!SHOP_VISIBLE && (
        <section id="avance" className="container-x py-12 text-center md:py-16">
          <Reveal>
            <p className="label font-bold text-star">Presentación</p>
            <h2 className="display mt-3 text-5xl md:text-7xl">{LAUNCH_LABEL}</h2>
          </Reveal>
          <div className="mx-auto mt-8 grid max-w-3xl grid-cols-3 gap-3 md:gap-6">
            {AVANCE.map((src, i) => (
              <Reveal key={src} delay={i * 80}>
                <div className="relative aspect-square overflow-hidden rounded-card border border-line bg-surface">
                  {/* Ya viene chica y borrosa: el efecto de CSS solo la oscurece, no hay nada que revelar. */}
                  <Image src={src} alt="" fill sizes="(min-width: 768px) 240px, 33vw" className="scale-110 object-cover blur-md brightness-[0.55] grayscale" />
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Lo nuevo / teaser del drop */}
      <section id="drop" className="container-x scroll-mt-24 py-16 md:py-24">
        <Reveal className="mb-10 flex items-end justify-between gap-4">
          <div>
            <h2 className="display text-5xl md:text-7xl">{LAUNCHED ? "Lo nuevo" : "Drop 001"}</h2>
            {!LAUNCHED && <DropDate dropDate={DROP_DATE} />}
          </div>
          {LAUNCHED && <Link href="/tienda" className="label font-bold underline underline-offset-4 hover:text-star">Ver todo</Link>}
        </Reveal>
        {LAUNCHED ? (
          <div className="mx-auto grid max-w-sm grid-cols-1 gap-6 sm:max-w-none sm:grid-cols-3 md:gap-8">
            {latest.map((p, i) => (
              <Reveal key={p.id} delay={i * 90}>
                <ProductCard product={p} priority={i < 2} />
              </Reveal>
            ))}
          </div>
        ) : PREVIEW ? (
          /* Presentación: se ven la prenda y los precios, pero no hay enlaces (no se entra a la tienda ni al detalle). */
          <div className="mx-auto grid max-w-sm grid-cols-1 gap-6 sm:max-w-none sm:grid-cols-3 md:gap-8">
            {latest.map((p, i) => (
              <Reveal key={p.id} delay={i * 90}>
                <div className="relative aspect-square overflow-hidden rounded-card border border-line bg-surface">
                  <Image src={p.images[0]} alt={p.name} fill priority={i < 2} sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />
                </div>
                <div className="mt-4 space-y-1">
                  <h3 className="label font-bold text-paper">{p.name}</h3>
                  <p className="label text-star">{CATEGORIES.find((c) => c.value === p.category)?.label ?? p.category}</p>
                  <p className="label font-bold text-paper">{formatPrice(p.price)}</p>
                  {p.price !== null && <p className="label text-[11px] text-star">{INSTALLMENTS_LABEL}</p>}
                  {p.price !== null && <p className="label text-[11px] text-star">{formatPrice(transferPrice(p.price))} con transferencia</p>}
                </div>
              </Reveal>
            ))}
          </div>
        ) : (
          <TeaserGrid images={latest.map((p) => `/img/teaser/${p.slug}.jpg`)} prices={latest.map((p) => p.price)} dropDate={DROP_DATE} />
        )}
      </section>

      {/* Lookbook */}
      <section id="lookbook" className="container-x py-16 md:py-24">
        <Reveal>
          <h2 className="display text-5xl md:text-7xl">Lookbook</h2>
          <p className="label mb-10 mt-4 max-w-[60ch] text-star">Esta sección está pensada para que veas cómo quedan puestas las prendas.</p>
        </Reveal>
        <div className="grid gap-4 md:grid-cols-[2fr_1fr] md:gap-6">
          {LOOK.map((l, i) => (
            <Reveal key={l.src} delay={i * 80}>
              <div className={`group relative overflow-hidden rounded-card border border-line ${l.box} md:aspect-auto md:h-[480px]`}>
                <Image
                  src={`/img/look/${l.src}.jpg`}
                  alt={l.alt}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Fotos con la bermuda */}
      <section aria-label="Lookbook: bermuda" className="container-x pb-16 md:pb-24">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
          {LOOK_BERMUDA.map((l, i) => (
            <Reveal key={l.src} delay={i * 80}>
              <div className="relative aspect-[3/4] overflow-hidden rounded-card border border-line bg-surface">
                <Image src={`/img/look/${l.src}.jpg`} alt={l.alt} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Newsletter />
    </>
  );
}
