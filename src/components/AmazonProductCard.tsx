"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import {
  fetchAmazonSearch,
  formatAmazonFetchedAt,
  type AmazonLiveItem,
  type AmazonVariation,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface AmazonProductCardProps {
  product: ArticleProduct;
  index?: number;
  region?: AmazonStoreRegion;
  liveItem?: AmazonLiveItem | null;
  alternatives?: AmazonLiveItem[];
  variations?: AmazonVariation[];
  variationDimensions?: string[];
  isLiveES?: boolean;
}

export default function AmazonProductCard({
  product,
  index,
  region: regionProp,
  liveItem = null,
  alternatives: alternativesProp = [],
  variations = [],
  variationDimensions = [],
  isLiveES = false,
}: AmazonProductCardProps) {
  const [detectedRegion, setDetectedRegion] = useState<AmazonStoreRegion>("ES");
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [fetchedAlts, setFetchedAlts] = useState<AmazonLiveItem[]>([]);

  useEffect(() => {
    if (regionProp) return;
    setDetectedRegion(detectUserAmazonRegion());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setDetectedRegion(detail);
    };
    window.addEventListener("midardo-region-change", onChange);
    return () => window.removeEventListener("midardo-region-change", onChange);
  }, [regionProp]);

  const region = regionProp || detectedRegion;
  const activeESLive = region === "ES" && isLiveES;

  const selectedVariation = useMemo(() => {
    if (!activeESLive || !selectedVariationAsin || variations.length <= 1) return null;
    return variations.find((v) => v.asin === selectedVariationAsin) || null;
  }, [activeESLive, selectedVariationAsin, variations]);

  const activePriceDisplay = activeESLive
    ? selectedVariation?.price_display || liveItem?.price_display || null
    : null;
  const activeListPriceDisplay = activeESLive
    ? selectedVariation?.list_price_display || liveItem?.list_price_display || null
    : null;
  const activeSavingsPct = activeESLive
    ? selectedVariation?.savings_percentage ?? liveItem?.savings_percentage ?? null
    : null;
  const activeInStock = activeESLive
    ? selectedVariation
      ? selectedVariation.in_stock
      : Boolean(liveItem?.in_stock)
    : false;
  const activeIsOutOfStock = activeESLive
    ? selectedVariation
      ? selectedVariation.is_out_of_stock
      : Boolean(liveItem?.is_out_of_stock)
    : false;
  const activeImageUrl = activeESLive
    ? selectedVariation?.image_url || liveItem?.image_large_url || liveItem?.image_medium_url || null
    : null;
  const activeLiveUrl = activeESLive
    ? selectedVariation?.detail_page_url || liveItem?.detail_page_url || null
    : null;
  const activeAsin = selectedVariation?.asin || liveItem?.asin || product.asinES;
  const fetchedLabel = activeESLive ? formatAmazonFetchedAt(liveItem?.fetched_at) : null;

  useEffect(() => {
    setImgFailed(false);
  }, [activeImageUrl]);

  // If out of stock in ES and parent did not pass in-stock alternatives, fetch via SearchItems
  useEffect(() => {
    if (!activeESLive || !activeIsOutOfStock) return;
    const existingInStock = alternativesProp.filter(
      (a) => a.in_stock && a.asin !== activeAsin
    );
    if (existingInStock.length > 0) return;

    let cancelled = false;
    fetchAmazonSearch(product.queryES, 4).then((res) => {
      if (cancelled) return;
      setFetchedAlts(res.filter((a) => a.in_stock && a.asin !== activeAsin).slice(0, 3));
    });
    return () => {
      cancelled = true;
    };
  }, [activeESLive, activeIsOutOfStock, alternativesProp, activeAsin, product.queryES]);

  const inStockAlternatives = useMemo(() => {
    const combined = [...alternativesProp, ...fetchedAlts];
    const seen = new Set<string>();
    return combined
      .filter((a) => {
        if (!a.in_stock || a.asin === activeAsin || seen.has(a.asin)) return false;
        seen.add(a.asin);
        return true;
      })
      .slice(0, 3);
  }, [alternativesProp, fetchedAlts, activeAsin]);

  const showLivePriceBlock = activeESLive && Boolean(activePriceDisplay);
  const showPhoto = Boolean(activeImageUrl && !imgFailed);

  return (
    <article className="md-card rounded-3xl border border-[#100d0c]/12 bg-white p-5 sm:p-7">
      <div className={`grid gap-5 ${showPhoto ? "sm:grid-cols-12 sm:items-start" : ""}`}>
        {showPhoto && activeImageUrl && (
          <div className="sm:col-span-4 lg:col-span-3">
            <a
              href={activeLiveUrl || undefined}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="flex h-44 w-full items-center justify-center rounded-2xl border border-[#100d0c]/10 bg-white p-3 transition-transform hover:scale-[1.02]"
            >
              <img
                src={activeImageUrl}
                alt={product.name}
                loading="lazy"
                onError={() => setImgFailed(true)}
                className="max-h-full max-w-full object-contain"
              />
            </a>
          </div>
        )}

        <div className={showPhoto ? "sm:col-span-8 lg:col-span-9" : ""}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {typeof index === "number" && (
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#100d0c] text-xs font-black text-[#ece0d8]">
                    #{index + 1}
                  </span>
                )}
                {product.badge && (
                  <span className="inline-flex rounded-full bg-[#ece0d8] px-3 py-1 text-xs font-black uppercase tracking-wide text-[#100d0c]">
                    {product.badge}
                  </span>
                )}
                {showLivePriceBlock && activeInStock && !activeIsOutOfStock && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-black text-emerald-800">
                    ✓ En stock
                  </span>
                )}
                {activeESLive && activeIsOutOfStock && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-black text-amber-900">
                    ⚠ Temporalmente sin stock
                  </span>
                )}
              </div>

              <h3 className="mt-2.5 text-2xl font-black tracking-[-0.03em] text-[#100d0c]">
                {product.name}
              </h3>
              <p className="mt-1 text-sm font-semibold text-[#0a2a9c]">
                Ideal para: <span className="text-[#100d0c]">{product.bestFor}</span>
              </p>

              {/* Strict Hybrid Mode: live price ONLY when region === "ES" && live && price_display */}
              {showLivePriceBlock && activePriceDisplay && (
                <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
                  <span className="text-2xl font-black tracking-[-0.03em] text-[#100d0c]">
                    {activePriceDisplay}
                  </span>
                  {activeListPriceDisplay && activeListPriceDisplay !== activePriceDisplay && (
                    <span className="text-sm font-semibold text-[#5b504a] line-through">
                      {activeListPriceDisplay}
                    </span>
                  )}
                  {typeof activeSavingsPct === "number" && activeSavingsPct > 0 && (
                    <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-black text-white">
                      -{activeSavingsPct}%
                    </span>
                  )}
                </div>
              )}
            </div>

            <AmazonButton
              queryES={product.queryES}
              queryUS={product.queryUS}
              asinES={activeAsin}
              asinUS={product.asinUS}
              liveUrl={activeLiveUrl}
              regionOverride={region}
              label={
                showLivePriceBlock
                  ? "Comprar en Amazon.es"
                  : region === "ES"
                    ? "Ver precio en Amazon España"
                    : "Ver precio en Amazon USA/Latam"
              }
            />
          </div>

          {/* Interactive GetVariations Selector (ES live only) */}
          {activeESLive && variations.length > 1 && (
            <div className="mt-4 rounded-2xl border border-[#100d0c]/10 bg-[#f6efe9]/70 p-3.5">
              <p className="text-[11px] font-black uppercase tracking-wider text-[#7a4a00]">
                Variantes disponibles en Amazon España
                {variationDimensions.length > 0 ? ` (${variationDimensions.join(" / ")})` : ""}:
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {variations.map((v) => {
                  const isSelected = selectedVariation?.asin === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVariationAsin(isSelected ? null : v.asin)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-black transition-all ${
                        isSelected
                          ? "border-[#c8101a] bg-[#c8101a] text-white"
                          : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a]"
                      }`}
                    >
                      <span>{v.label}</span>
                      {v.price_display && (
                        <span className={`ml-1.5 ${isSelected ? "text-white/90" : "text-[#5b504a]"}`}>
                          · {v.price_display}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Out-of-stock amber alert + automatic in-stock alternatives via SearchItems */}
          {activeESLive && activeIsOutOfStock && (
            <div className="mt-4 rounded-2xl border border-amber-500/40 bg-amber-50 p-4">
              <p className="text-xs font-black uppercase tracking-wider text-amber-900">
                ⚠ Temporalmente sin stock en Amazon España
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-950">
                Este modelo concreto no tiene disponibilidad inmediata ahora mismo.
                {inStockAlternatives.length > 0
                  ? " Aquí tienes alternativas verificadas en stock hoy:"
                  : " Puedes comprobar si hay reposición o vendedores externos en Amazon España."}
              </p>
              {inStockAlternatives.length > 0 && (
                <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                  {inStockAlternatives.map((alt) => (
                    <a
                      key={alt.asin}
                      href={alt.detail_page_url || "#"}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="flex flex-col justify-between rounded-xl border border-amber-900/15 bg-white p-2.5 transition-colors hover:border-[#c8101a]"
                    >
                      <div className="flex items-center gap-2.5">
                        {(alt.image_medium_url || alt.image_large_url) && (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#100d0c]/10 bg-white p-1">
                            <img
                              src={alt.image_medium_url || alt.image_large_url || ""}
                              alt={alt.title || "Alternativa en stock"}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        )}
                        <p className="line-clamp-2 text-[11px] font-black leading-snug text-[#100d0c]">
                          {alt.title || "Alternativa disponible"}
                        </p>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-1 text-[11px]">
                        {alt.price_display ? (
                          <span className="font-black text-emerald-800">{alt.price_display}</span>
                        ) : (
                          <span className="font-semibold text-emerald-800">✓ En stock</span>
                        )}
                        <span className="font-black text-[#c8101a]">Ver →</span>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {(product.weightGrams || product.tipOrBoardType || product.materialOrTech) && (
        <div className="mt-4 grid gap-3 rounded-2xl bg-[#f6efe9] p-4 sm:grid-cols-3">
          {product.weightGrams && (
            <div>
              <span className="block text-[11px] font-black uppercase tracking-wider text-[#7a4a00]">
                Peso / Medida
              </span>
              <span className="text-sm font-black text-[#100d0c]">{product.weightGrams}</span>
            </div>
          )}
          {product.tipOrBoardType && (
            <div>
              <span className="block text-[11px] font-black uppercase tracking-wider text-[#7a4a00]">
                Modalidad / Punta
              </span>
              <span className="text-sm font-black text-[#100d0c]">{product.tipOrBoardType}</span>
            </div>
          )}
          {product.materialOrTech && (
            <div>
              <span className="block text-[11px] font-black uppercase tracking-wider text-[#7a4a00]">
                Material / Tecnología
              </span>
              <span className="text-sm font-black text-[#100d0c]">{product.materialOrTech}</span>
            </div>
          )}
        </div>
      )}

      <p className="mt-4 text-[16px] leading-relaxed text-[#29221f]">{product.analysis}</p>

      {product.keySpecs && product.keySpecs.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {product.keySpecs.map((spec) => (
            <span
              key={spec}
              className="rounded-full border border-[#100d0c]/12 bg-[#f6efe9] px-3 py-1 text-xs font-semibold text-[#3b332f]"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-900/12 bg-emerald-50/75 p-4">
          <p className="text-xs font-black uppercase tracking-wider text-emerald-900">
            ✓ Puntos Fuertes
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-emerald-950">
            {product.pros.map((pro) => (
              <li key={pro} className="flex gap-2">
                <span className="font-black text-emerald-700">+</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-amber-900/12 bg-amber-50/75 p-4">
          <p className="text-xs font-black uppercase tracking-wider text-amber-900">
            ✕ A Tener en Cuenta
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-amber-950">
            {product.cons.map((con) => (
              <li key={con} className="flex gap-2">
                <span className="font-black text-amber-700">−</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <span className="text-[11px] leading-snug text-[#5b504a]">
          {showLivePriceBlock && fetchedLabel
            ? `Precio y disponibilidad verificados en Amazon.es el ${fetchedLabel}. Sujetos a cambios.`
            : "Enlace de afiliado Amazon geolocalizado (España / USA-Latam)."}
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={activeAsin}
          asinUS={product.asinUS}
          liveUrl={activeLiveUrl}
          regionOverride={region}
          compact
        />
      </div>
    </article>
  );
}
