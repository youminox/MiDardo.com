"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatAmazonFetchedAt,
  pickBestLiveItem,
  type AmazonLiveItem,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface ShowcaseItem {
  id: string;
  badge: string;
  name: string;
  subtitle: string;
  specs: string[];
  reviewSlug: string;
  queryES: string;
  queryUS: string;
}

const FLAGSHIP_PRODUCTS: ShowcaseItem[] = [
  {
    id: "winmau-blade-6-dual-core",
    badge: "Diana Estrella Sisal",
    name: "Winmau Blade 6 Dual Core",
    subtitle: "Doble densidad de sisal africano sin grapas con nivelación Rota-Lock.",
    specs: ["Alambre 60° ultrafino", "Homologada WDF", "Punta de acero"],
    reviewSlug: "winmau-blade-6-dual-core-analisis",
    queryES: "Winmau Blade 6 Dual Core diana sisal",
    queryUS: "Winmau Blade 6 Dual Core bristle dartboard",
  },
  {
    id: "red-dragon-javelin",
    badge: "Top Dardos Tungsteno",
    name: "Red Dragon Javelin 85% Tungsteno",
    subtitle: "El referente calidad-precio para dar el salto al tungsteno real (22g / 24g).",
    specs: ["85% Tungsteno", "Barril recto 54 mm", "Agarre anillado firme"],
    reviewSlug: "red-dragon-javelin-dardos-tungsteno-analisis",
    queryES: "Red Dragon Javelin dardos tungsteno 22g 24g",
    queryUS: "Red Dragon Javelin tungsten steel tip darts",
  },
  {
    id: "target-k-flex",
    badge: "Mejora #1 en Vuelo",
    name: "Target K-Flex Plumas Integradas",
    subtitle: "Sistema caña + pluma en una pieza a 90° exactos sin efecto Robin Hood.",
    specs: ["Ángulo fijo 90°", "Eje semiflexible", "Rosca universal 2BA"],
    reviewSlug: "target-k-flex-plumas-integradas-analisis",
    queryES: "Target K-Flex plumas integradas dardos",
    queryUS: "Target K-Flex integrated dart flights shafts",
  },
  {
    id: "gran-board-3s",
    badge: "Smartboard Online Pro",
    name: "Gran Board 3s Bluetooth LED",
    subtitle: "Compite online con cámara desde casa con espuma acústica silenciosa.",
    specs: ["App iOS/Android/TV", "Aro LED interactivo", "Punta blanda 16–18g"],
    reviewSlug: "gran-board-3s-diana-bluetooth-analisis",
    queryES: "Gran Board 3s diana electronica bluetooth",
    queryUS: "Gran Board 3s Bluetooth electronic dartboard",
  },
];

export default function AmazonHomeShowcase({
  publishedSlugs,
}: {
  publishedSlugs: string[];
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [liveMap, setLiveMap] = useState<Record<string, AmazonLiveItem | null>>({});
  const [isLiveES, setIsLiveES] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const pubSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("midardo-region-change", onChange);
    return () => window.removeEventListener("midardo-region-change", onChange);
  }, []);

  useEffect(() => {
    if (region !== "ES") {
      setIsLiveES(false);
      return;
    }

    let cancelled = false;
    fetchAmazonBundle({
      searchQueries: FLAGSHIP_PRODUCTS.map((p) => p.queryES),
    }).then((bundle) => {
      if (cancelled) return;
      const next: Record<string, AmazonLiveItem | null> = {};
      for (const item of FLAGSHIP_PRODUCTS) {
        next[item.id] = pickBestLiveItem(bundle.searches[item.queryES]);
      }
      setLiveMap(next);
      setIsLiveES(Object.values(next).some(Boolean));
    });

    return () => {
      cancelled = true;
    };
  }, [region]);

  const latestFetchedLabel = useMemo(() => {
    if (region !== "ES" || !isLiveES) return null;
    let latestIso: string | null = null;
    for (const item of Object.values(liveMap)) {
      if (item?.fetched_at && (!latestIso || item.fetched_at > latestIso)) {
        latestIso = item.fetched_at;
      }
    }
    return formatAmazonFetchedAt(latestIso);
  }, [region, isLiveES, liveMap]);

  const hasAnyLivePrice = useMemo(() => {
    if (region !== "ES" || !isLiveES) return false;
    return Object.values(liveMap).some((it) => Boolean(it?.price_display));
  }, [region, isLiveES, liveMap]);

  return (
    <section
      id="vitrina-amazon"
      className="scroll-mt-24 border-y border-[#100d0c]/12 bg-[#f6efe9] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#100d0c] px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#ece0d8]">
              {region === "ES" && isLiveES ? "● Catálogo en Vivo · Amazon España" : "Selección Estrella de Dardos · Amazon"}
            </span>
            <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] leading-[0.9] text-[#100d0c] sm:text-6xl">
              Equipamiento Estrella en Amazon.
            </h2>
            <p className="mt-3 text-base text-[#4b423d]">
              Los 4 pilares más recomendados por jugadores de sisal y electrónica: diana profesional
              sin grapas, tungsteno de iniciación, plumas integradas a 90° y smartboard online.
            </p>
          </div>
          <Link href="/recomendador/" className="more self-start sm:self-end">
            Abrir recomendador personalizado
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FLAGSHIP_PRODUCTS.map((item) => {
            const live = region === "ES" && isLiveES ? liveMap[item.id] || null : null;
            const photoUrl =
              !failedImages[item.id] && live
                ? live.image_large_url || live.image_medium_url
                : null;
            const showPrice = Boolean(region === "ES" && isLiveES && live?.price_display);
            const hasReview = pubSet.has(item.reviewSlug);

            return (
              <article
                key={item.id}
                className="md-card flex flex-col justify-between rounded-3xl border border-[#100d0c]/12 bg-white p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#ece0d8] px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-[#100d0c]">
                      {item.badge}
                    </span>
                    {showPrice && live?.in_stock && !live?.is_out_of_stock && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800">
                        ✓ En stock
                      </span>
                    )}
                    {region === "ES" && isLiveES && live?.is_out_of_stock && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-900">
                        Sin stock
                      </span>
                    )}
                  </div>

                  {photoUrl && (
                    <a
                      href={live?.detail_page_url || undefined}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="mt-4 flex h-40 w-full items-center justify-center rounded-2xl border border-[#100d0c]/10 bg-white p-3"
                    >
                      <img
                        src={photoUrl}
                        alt={item.name}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="max-h-full max-w-full object-contain"
                      />
                    </a>
                  )}

                  <h3 className="mt-4 text-xl font-black leading-snug tracking-[-0.03em] text-[#100d0c]">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4b423d]">
                    {item.subtitle}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.specs.map((sp) => (
                      <span
                        key={sp}
                        className="rounded-full border border-[#100d0c]/10 bg-[#f6efe9] px-2.5 py-0.5 text-[11px] font-semibold text-[#3b332f]"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 border-t border-[#100d0c]/10 pt-4">
                  {showPrice && live?.price_display && (
                    <div className="mb-3 flex flex-wrap items-baseline gap-2">
                      <span className="text-xl font-black text-[#100d0c]">
                        {live.price_display}
                      </span>
                      {live.list_price_display &&
                        live.list_price_display !== live.price_display && (
                          <span className="text-xs text-[#5b504a] line-through">
                            {live.list_price_display}
                          </span>
                        )}
                      {typeof live.savings_percentage === "number" &&
                        live.savings_percentage > 0 && (
                          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-black text-white">
                            -{live.savings_percentage}%
                          </span>
                        )}
                    </div>
                  )}

                  <AmazonButton
                    queryES={item.queryES}
                    queryUS={item.queryUS}
                    asinES={live?.asin}
                    liveUrl={live?.detail_page_url}
                    regionOverride={region}
                    label={
                      showPrice
                        ? "Ver en Amazon.es"
                        : region === "ES"
                          ? "Ver precio en Amazon.es"
                          : "Ver en Amazon USA/Latam"
                    }
                    compact
                    className="w-full"
                  />

                  {hasReview && (
                    <Link
                      href={`/${item.reviewSlug}/`}
                      className="mt-2.5 block text-center text-xs font-black text-[#100d0c] hover:text-[#c8101a]"
                    >
                      Leer análisis técnico →
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {region === "ES" && hasAnyLivePrice && latestFetchedLabel && (
          <p className="mt-6 text-[11px] leading-relaxed text-[#5b504a]">
            * Precios y disponibilidad en Amazon España verificados el {latestFetchedLabel}.
            Sujetos a cambios en Amazon.es. Enlaces de afiliado sin coste adicional para ti.
          </p>
        )}
      </div>
    </section>
  );
}
