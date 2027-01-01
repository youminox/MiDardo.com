import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import RavelDartsScrollFilm from "@/components/home/RavelDartsScrollFilm";
import DartsScoreboard from "@/components/DartsScoreboard";
import DartsRecommender from "@/components/DartsRecommender";
import AmazonHomeShowcase from "@/components/AmazonHomeShowcase";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Guía de Dardos, Marcador 301/501/Cricket y Recomendador`,
  description:
    "Guía especializada de dardos en español: marcador digital 301, 501 y Cricket, recomendador de dardos según peso, material y diana, y comparativas de Winmau, Target, Harrows y Unicorn en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Guía de Dardos, Marcador 501/Cricket y Comparativas`,
    description:
      "Marcador interactivo de 301, 501 y Cricket, recomendador de dardos de tungsteno y análisis honestos de dianas profesionales y electrónicas en Amazon.",
  },
};

const HOME_FAQS = [
  {
    q: "¿A qué altura y distancia oficial se coloca una diana de dardos?",
    a: "Según la normativa oficial WDF y PDC, el centro del Bullseye (diana roja central) debe situarse exactamente a 1,73 metros desde el suelo. La línea de lanzamiento (oche) se marca a 2,37 metros en horizontal desde la cara frontal de la diana en acero (2,93 m en diagonal desde el Bull). En algunas ligas electrónicas soft tip se emplean 2,44 metros.",
  },
  {
    q: "¿Qué peso de dardos de tungsteno conviene elegir si estoy empezando?",
    a: "Para diana de sisal (punta de acero), el rango más equilibrado y fácil de dominar al empezar es de 22 a 24 gramos con 80%–90% de tungsteno (como Red Dragon Javelin, Harrows Assassin o Target Bolide). Para diana electrónica (soft tip), no superes los 18 gramos (máximo 20g) para evitar dañar la matriz de segmentos.",
  },
  {
    q: "¿Cuál es la diferencia entre una diana Winmau Blade 6 estándar, Dual Core y Triple Core?",
    a: "La Blade 6 estándar usa sisal africano de densidad uniforme y alambre ultrafino a 60°. La Dual Core añade una capa exterior más blanda y un núcleo interior más denso para reducir rebotes y aumentar durabilidad. La Triple Core Carbon incorpora una tercera capa reforzada con fibra de carbono de máxima autorreparación y anillo numérico cortado a láser (modelo oficial PDC).",
  },
  {
    q: "¿Qué sistema de plumas integradas dura más: Target K-Flex o Condor Axe?",
    a: "Ambos mantienen un ángulo exacto de 90° y eliminan el efecto Robin Hood. Condor Axe es más rígido y ofrece una trayectoria seca con gran resistencia a impactos; Target K-Flex incorpora un eje ligeramente flexible que absorbe parte del rebote cuando choca un dardo contra otro en el Triple 20 y suele tener un precio algo más contenido en Amazon.",
  },
];

function resolveLocalOrFallback(slug: string, fallbackStill: string): string {
  const localAbs = path.join(process.cwd(), "public", "images", "articles", `${slug}.webp`);
  if (fs.existsSync(localAbs)) {
    return `/images/articles/${slug}.webp`;
  }
  return fallbackStill;
}

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const aceroImg = resolveLocalOrFallback(
    "mejores-dianas-sisal-profesionales",
    "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_063120_472f37d8-4676-4b47-92c5-c2ea2a90af2f_min.webp"
  );
  const electronicaImg = resolveLocalOrFallback(
    "mejores-dianas-electronicas-casa",
    "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_063121_9820d9ed-f58a-436f-a516-14f60dab80fe_min.webp"
  );

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: "Charlie Lingan",
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Pinned 700svh Ravel Scroll-Film + Self-Drawing Red Thread Modalities */}
      <RavelDartsScrollFilm aceroImg={aceroImg} electronicaImg={electronicaImg} />

      {/* 2. Interactive 5-Variable Darts & Dartboard Recommender */}
      <DartsRecommender publishedSlugs={publishedSlugs} />

      {/* 3. Interactive Digital Scoreboard (301, 501 Double Out + Checkouts & Cricket) */}
      <DartsScoreboard />

      {/* 3b. Live Amazon España Flagship Darts Showcase */}
      <AmazonHomeShowcase publishedSlugs={publishedSlugs} />

      {/* 4. Mandatory Home Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="destacados"
          className="scroll-mt-24 border-b border-[#100d0c]/12 bg-white py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="reveal flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#ece0d8]">
                  Selección Visual Editorial · {featuredWithPhotos.length} Comparativas Destacadas
                </span>
                <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] leading-[0.9] text-[#100d0c] sm:text-6xl">
                  Rankings y Análisis en Amazon.
                </h2>
                <p className="mt-3 text-base text-[#4b423d]">
                  Las comparativas más buscadas y pruebas modelo a modelo de Winmau, Target Darts,
                  Red Dragon, Harrows, Unicorn, Gran Board, Karella y Mission en Amazon España y
                  USA/Latinoamérica.
                </p>
              </div>
              <Link href="/guias/" className="more self-start sm:self-end">
                Ver todas las guías ({published.length})
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  className="md-card group flex flex-col overflow-hidden rounded-3xl border border-[#100d0c]/12 bg-[#f6efe9]/65"
                >
                  <div className="relative overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {item.transactionalSubtype && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#100d0c]/90 px-2.5 py-1 text-[10px] font-black uppercase text-[#ece0d8]">
                        {SUBTYPE_LABELS[item.transactionalSubtype]}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="text-lg font-black leading-snug tracking-[-0.025em] text-[#100d0c] group-hover:text-[#c8101a] transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#4b423d] line-clamp-2">
                        {item.metaDescription}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#100d0c]/10 pt-3 text-xs font-black text-[#100d0c]">
                      <span className="text-[#5b504a]">{item.readTime}</span>
                      <span className="text-[#c8101a] group-hover:translate-x-0.5 transition-transform">
                        Ver análisis →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. 8 Thematic Clusters Hub Navigation */}
      <section id="categorias" className="scroll-mt-24 bg-[#ece0d8] py-16 sm:py-24">
        <div className="wrap">
          <div className="reveal max-w-2xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#ece0d8]">
              8 Categorías Especializadas
            </span>
            <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] leading-[0.9] text-[#100d0c] sm:text-6xl">
              Explora por Equipamiento y Técnica.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((cluster) => (
              <Link
                key={cluster.id}
                href={`/categoria/${cluster.id}/`}
                className="md-card group flex flex-col justify-between rounded-3xl border border-[#100d0c]/12 bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{cluster.icon}</span>
                    <span className="rounded-full bg-[#f6efe9] px-2.5 py-0.5 text-[11px] font-black text-[#7a4a00]">
                      {countByCluster.get(cluster.id) || 0} guías
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-black tracking-[-0.03em] text-[#100d0c] group-hover:text-[#c8101a] transition-colors">
                    {cluster.shortName}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4b423d]">
                    {cluster.description}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-black text-[#c8101a]">
                  Entrar a la categoría →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Featured Informational Guides (Google Trends Pillars, 0 Images) */}
      {featuredInfos.length > 0 && (
        <section className="border-t border-[#100d0c]/12 bg-white py-16 sm:py-24">
          <div className="wrap">
            <div className="reveal flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 text-xs font-black uppercase tracking-wider text-white">
                  Reglas, Medidas, Cierres y Técnica
                </span>
                <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] leading-[0.9] text-[#100d0c] sm:text-6xl">
                  Guías de Entrenamiento y Reglamento.
                </h2>
              </div>
              <Link href="/categoria/tecnica-cierres-entrenamiento/" className="more">
                Ver escuela de técnica
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  className="md-card group flex flex-col justify-between rounded-3xl border border-[#100d0c]/12 bg-[#f6efe9]/60 p-5"
                >
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#0a2a9c]">
                      Guía Técnica · {info.readTime}
                    </span>
                    <h3 className="mt-2 text-lg font-black leading-snug tracking-[-0.025em] text-[#100d0c] group-hover:text-[#c8101a] transition-colors">
                      {info.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#4b423d] line-clamp-3">
                      {info.metaDescription}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex text-xs font-black text-[#100d0c] group-hover:text-[#c8101a]">
                    Leer guía completa →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. E-E-A-T Editorial Methodology & Quick Home FAQs */}
      <section className="border-t border-[#100d0c]/12 bg-[#f6efe9] py-16 sm:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="rounded-[2.25rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-10 lg:col-span-5">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white">
              Metodología E-E-A-T · Sin Patrocinios Ocultos
            </span>
            <h2 className="mt-4 text-3xl font-black tracking-[-0.04em] leading-[0.95] text-white sm:text-4xl">
              Cómo Evaluamos Dianas y Dardos.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#ece0d8]/85">
              Analizamos fichas reales de densidad de sisal africano, grosor de alambre a 60°,
              diámetro y longitud del barril en milímetros, porcentaje real de tungsteno (80%–97%),
              roscas 2BA / Swiss Point y nivel acústico en pisos urbanos antes de incluir cualquier
              producto de Amazon en nuestras comparativas.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/sobre-nosotros/" className="btn text-base min-h-[48px] px-6">
                Nuestra Metodología
              </Link>
              <Link
                href="/carlos-eden-lingan-borja/"
                className="inline-flex min-h-[48px] items-center rounded-full border border-white/25 px-5 text-xs font-black text-white hover:bg-white/10 transition-colors"
              >
                Propietario Editorial
              </Link>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-3xl font-black tracking-[-0.045em] text-[#100d0c] sm:text-4xl">
              Dudas Frecuentes sobre Dardos.
            </h2>
            {HOME_FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-3xl border border-[#100d0c]/12 bg-white p-5 open:border-[#c8101a]/50"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-base font-black text-[#100d0c] list-none">
                  <span>{faq.q}</span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ece0d8] text-sm font-black transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#3b332f]">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
