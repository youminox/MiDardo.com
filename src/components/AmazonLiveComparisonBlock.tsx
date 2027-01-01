"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
  pickBestLiveItem,
  type AmazonLiveItem,
  type AmazonVariation,
} from "@/lib/amazon-creators-client";
import AmazonProductCard from "@/components/AmazonProductCard";
import AmazonButton from "@/components/AmazonButton";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  heading: string;
}

interface VariationMapEntry {
  dimensions: string[];
  variations: AmazonVariation[];
}

export default function AmazonLiveComparisonBlock({
  products,
  heading,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [liveMap, setLiveMap] = useState<Record<string, AmazonLiveItem | null>>({});
  const [altsMap, setAltsMap] = useState<Record<string, AmazonLiveItem[]>>({});
  const [variationsMap, setVariationsMap] = useState<Record<string, VariationMapEntry>>({});
  const [isLiveES, setIsLiveES] = useState(false);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("midardo-region-change", onChange);
    return () => window.removeEventListener("midardo-region-change", onChange);
  }, []);

  const productKeysSignature = useMemo(
    () => products.map((p) => `${p.asinES || ""}|${p.queryES}`).join("::"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) {
      setIsLiveES(false);
      return;
    }

    let cancelled = false;

    const asins = products.map((p) => p.asinES).filter(Boolean) as string[];
    const searchQueries = products.map((p) => p.queryES).filter(Boolean);
    const firstAsin = asins[0] || null;

    fetchAmazonBundle({
      asins,
      searchQueries,
      variationAsin: firstAsin,
    }).then(async (bundle) => {
      if (cancelled) return;

      const nextLive: Record<string, AmazonLiveItem | null> = {};
      const nextAlts: Record<string, AmazonLiveItem[]> = {};
      const nextVars: Record<string, VariationMapEntry> = {};

      if (firstAsin && bundle.variations.length > 0) {
        nextVars[firstAsin] = {
          dimensions: bundle.dimensions,
          variations: bundle.variations,
        };
      }

      const resolvedAsinsForVariations: string[] = [];

      for (const p of products) {
        const searchList = bundle.searches[p.queryES] || [];
        const byAsin = p.asinES ? bundle.items[p.asinES.toUpperCase()] || null : null;
        const primary = byAsin || pickBestLiveItem(searchList);

        nextLive[p.name] = primary;
        nextAlts[p.name] = searchList.filter(
          (item) => item.in_stock && item.asin !== primary?.asin
        );

        if (
          primary?.asin &&
          !nextVars[primary.asin] &&
          resolvedAsinsForVariations.length < 3
        ) {
          resolvedAsinsForVariations.push(primary.asin);
        }
      }

      const anyLive = Object.values(nextLive).some(Boolean);
      setLiveMap(nextLive);
      setAltsMap(nextAlts);
      setVariationsMap(nextVars);
      setIsLiveES(anyLive);

      // Fetch variations for top resolved ES ASINs so GetVariations works seamlessly
      if (anyLive && resolvedAsinsForVariations.length > 0) {
        const varResults = await Promise.all(
          resolvedAsinsForVariations.map(async (asin) => ({
            asin,
            res: await fetchAmazonVariations(asin),
          }))
        );
        if (cancelled) return;
        const mergedVars = { ...nextVars };
        for (const { asin, res } of varResults) {
          if (res.variations.length > 1) {
            mergedVars[asin] = {
              dimensions: res.dimensions,
              variations: res.variations,
            };
          }
        }
        setVariationsMap(mergedVars);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, productKeysSignature, products]);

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
    return Object.values(liveMap).some((item) => Boolean(item?.price_display));
  }, [region, isLiveES, liveMap]);

  return (
    <section id="modelos-analizados" className="scroll-mt-24 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-[-0.035em] text-[#100d0c] sm:text-3xl">
            {heading}
          </h2>
          {region === "ES" && isLiveES && (
            <p className="mt-1 text-xs font-semibold text-emerald-800">
              ● Datos en directo conectados con Amazon España
            </p>
          )}
        </div>

        {products.length > 1 && (
          <div
            role="tablist"
            aria-label="Cambiar vista de productos"
            className="inline-flex rounded-full border border-[#100d0c]/15 bg-white p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-black transition-all ${
                viewMode === "cards"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#4b423d] hover:text-[#100d0c]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-black transition-all ${
                viewMode === "table"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#4b423d] hover:text-[#100d0c]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
        )}
      </div>

      {viewMode === "cards" ? (
        <div className="space-y-5">
          {products.map((prod, idx) => {
            const liveItem = liveMap[prod.name] || null;
            const resolvedAsin = liveItem?.asin || prod.asinES?.toUpperCase() || "";
            const varEntry = resolvedAsin ? variationsMap[resolvedAsin] : undefined;
            return (
              <AmazonProductCard
                key={prod.name}
                product={prod}
                index={idx}
                region={region}
                liveItem={liveItem}
                alternatives={altsMap[prod.name] || []}
                variations={varEntry?.variations || []}
                variationDimensions={varEntry?.dimensions || []}
                isLiveES={isLiveES}
              />
            );
          })}
        </div>
      ) : (
        <div className="md-table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                <th>Modelo</th>
                <th>Ideal para</th>
                <th>Especificaciones</th>
                {hasAnyLivePrice && <th>Precio Amazon.es</th>}
                <th>Enlace</th>
              </tr>
            </thead>
            <tbody>
              {products.map((prod, idx) => {
                const liveItem = region === "ES" && isLiveES ? liveMap[prod.name] || null : null;
                const thumb = liveItem?.image_medium_url || liveItem?.image_large_url || null;
                const showPrice = Boolean(liveItem?.price_display);
                return (
                  <tr key={prod.name}>
                    <td>
                      <div className="flex items-center gap-3 min-w-[200px]">
                        {thumb && (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                            <img
                              src={thumb}
                              alt={prod.name}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#100d0c] text-[10px] font-black text-[#ece0d8]">
                              {idx + 1}
                            </span>
                            {prod.badge && (
                              <span className="rounded-full bg-[#ece0d8] px-2 py-0.5 text-[10px] font-black uppercase text-[#100d0c]">
                                {prod.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-black text-[#100d0c]">{prod.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-xs font-semibold text-[#3b332f]">{prod.bestFor}</td>
                    <td className="text-xs text-[#3b332f]">
                      <div className="space-y-0.5">
                        {prod.weightGrams && (
                          <p>
                            <strong className="text-[#100d0c]">Peso:</strong> {prod.weightGrams}
                          </p>
                        )}
                        {prod.materialOrTech && (
                          <p>
                            <strong className="text-[#100d0c]">Material:</strong>{" "}
                            {prod.materialOrTech}
                          </p>
                        )}
                        {prod.tipOrBoardType && (
                          <p>
                            <strong className="text-[#100d0c]">Tipo:</strong> {prod.tipOrBoardType}
                          </p>
                        )}
                      </div>
                    </td>
                    {hasAnyLivePrice && (
                      <td className="whitespace-nowrap">
                        {showPrice && liveItem?.price_display ? (
                          <div>
                            <p className="text-base font-black text-[#100d0c]">
                              {liveItem.price_display}
                            </p>
                            <div className="mt-0.5 flex items-center gap-1.5">
                              {liveItem.list_price_display &&
                                liveItem.list_price_display !== liveItem.price_display && (
                                  <span className="text-[11px] text-[#5b504a] line-through">
                                    {liveItem.list_price_display}
                                  </span>
                                )}
                              {typeof liveItem.savings_percentage === "number" &&
                                liveItem.savings_percentage > 0 && (
                                  <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                                    -{liveItem.savings_percentage}%
                                  </span>
                                )}
                            </div>
                            {liveItem.is_out_of_stock ? (
                              <span className="mt-1 inline-block text-[10px] font-black text-amber-800">
                                ⚠ Sin stock
                              </span>
                            ) : liveItem.in_stock ? (
                              <span className="mt-1 inline-block text-[10px] font-black text-emerald-700">
                                ✓ En stock
                              </span>
                            ) : null}
                          </div>
                        ) : (
                          <span className="text-xs font-semibold text-[#5b504a]">Consultar</span>
                        )}
                      </td>
                    )}
                    <td className="whitespace-nowrap">
                      <AmazonButton
                        queryES={prod.queryES}
                        queryUS={prod.queryUS}
                        asinES={liveItem?.asin || prod.asinES}
                        asinUS={prod.asinUS}
                        liveUrl={liveItem?.detail_page_url}
                        regionOverride={region}
                        label={region === "ES" ? "Ver en Amazon.es" : "Ver en Amazon"}
                        compact
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {region === "ES" && hasAnyLivePrice && latestFetchedLabel && (
        <p className="text-[11px] leading-relaxed text-[#5b504a]">
          * Precios y disponibilidad de Amazon España actualizados a fecha {latestFetchedLabel}.
          Los precios y la disponibilidad son precisos en el momento indicado y están sujetos a
          cambios en Amazon.es.
        </p>
      )}
    </section>
  );
}
