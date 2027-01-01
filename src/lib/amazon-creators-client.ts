"use client";

import { AMAZON_TAG_ES } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const MAX_ASINS_PER_BATCH = 10;
const MAX_QUERIES_PER_BATCH = 6;
const CLIENT_TTL_MS = 10 * 60 * 1000;

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at?: string;
}

export interface AmazonVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleResult {
  live: boolean;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonVariation[];
  reason?: string;
}

export interface AmazonVariationsResult {
  live: boolean;
  dimensions: string[];
  variations: AmazonVariation[];
  reason?: string;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const itemCache = new Map<string, CacheEntry<AmazonLiveItem | null>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveItem[]>>();
const variationCache = new Map<string, CacheEntry<AmazonVariationsResult>>();
const inflightRequests = new Map<string, Promise<unknown>>();

function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): T | undefined {
  const entry = map.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt <= Date.now()) {
    map.delete(key);
    return undefined;
  }
  return entry.value;
}

function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, value: T) {
  map.set(key, { value, expiresAt: Date.now() + CLIENT_TTL_MS });
}

function normalizeAsin(asin?: string | null): string | null {
  if (!asin) return null;
  const clean = asin.trim().toUpperCase();
  return ASIN_RE.test(clean) ? clean : null;
}

function normalizeQuery(q?: string | null): string | null {
  if (!q) return null;
  const clean = q.trim();
  return clean.length > 0 ? clean : null;
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

async function postAmazonApi<T>(
  payload: Record<string, unknown>,
  dedupeKey: string,
  timeoutMs = 7000
): Promise<T | null> {
  const existing = inflightRequests.get(dedupeKey);
  if (existing) {
    return (await existing) as T | null;
  }

  const run = (async (): Promise<T | null> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const json = (await res.json()) as T;
      return json;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
      inflightRequests.delete(dedupeKey);
    }
  })();

  inflightRequests.set(dedupeKey, run);
  return await run;
}

export async function fetchAmazonBundle(params: {
  asins?: (string | undefined | null)[];
  searchQueries?: (string | undefined | null)[];
  variationAsin?: string | null;
  partnerTag?: string;
}): Promise<AmazonBundleResult> {
  const partnerTag = params.partnerTag || AMAZON_TAG_ES;

  const uniqueAsins = Array.from(
    new Set((params.asins || []).map(normalizeAsin).filter((v): v is string => Boolean(v)))
  );
  const uniqueQueries = Array.from(
    new Set(
      (params.searchQueries || []).map(normalizeQuery).filter((v): v is string => Boolean(v))
    )
  );
  const cleanVarAsin = normalizeAsin(params.variationAsin);

  const items: Record<string, AmazonLiveItem> = {};
  const searches: Record<string, AmazonLiveItem[]> = {};
  let dimensions: string[] = [];
  let variations: AmazonVariation[] = [];
  let firstReason: string | undefined;

  const missingAsins: string[] = [];
  for (const asin of uniqueAsins) {
    const cached = getCached(itemCache, `${partnerTag}:${asin}`);
    if (cached !== undefined) {
      if (cached) items[asin] = cached;
    } else {
      missingAsins.push(asin);
    }
  }

  const missingQueries: string[] = [];
  for (const q of uniqueQueries) {
    const cached = getCached(searchCache, `${partnerTag}:${q.toLowerCase()}`);
    if (cached !== undefined) {
      searches[q] = cached;
    } else {
      missingQueries.push(q);
    }
  }

  let needVarAsin: string | null = null;
  if (cleanVarAsin) {
    const cachedVar = getCached(variationCache, `${partnerTag}:${cleanVarAsin}`);
    if (cachedVar) {
      dimensions = cachedVar.dimensions;
      variations = cachedVar.variations;
    } else {
      needVarAsin = cleanVarAsin;
    }
  }

  if (missingAsins.length > 0 || missingQueries.length > 0 || needVarAsin) {
    const asinChunks = chunkArray(missingAsins, MAX_ASINS_PER_BATCH);
    const queryChunks = chunkArray(missingQueries, MAX_QUERIES_PER_BATCH);
    const batchCount = Math.max(asinChunks.length, queryChunks.length, needVarAsin ? 1 : 0);

    const promises: Promise<void>[] = [];

    for (let i = 0; i < batchCount; i++) {
      const batchAsins = asinChunks[i] || [];
      const batchQueries = queryChunks[i] || [];
      const batchVarAsin = i === 0 ? needVarAsin : null;

      const payload: Record<string, unknown> = {
        action: "bundle",
        country: "ES",
        partner_tag: partnerTag,
        asins: batchAsins,
        search_queries: batchQueries,
      };
      if (batchVarAsin) {
        payload.variation_asin = batchVarAsin;
      }

      const dedupeKey = `bundle:${partnerTag}:${batchAsins.join(",")}|${batchQueries
        .map((q) => q.toLowerCase())
        .join("||")}|${batchVarAsin || ""}`;

      promises.push(
        postAmazonApi<{
          ok?: boolean;
          live?: boolean;
          reason?: string;
          items?: Record<string, AmazonLiveItem>;
          searches?: Record<string, AmazonLiveItem[]>;
          dimensions?: string[];
          variations?: AmazonVariation[];
        }>(payload, dedupeKey).then((data) => {
          if (!data || !data.ok) return;
          if (!firstReason && data.reason) firstReason = data.reason;

          const returnedItems = data.items || {};
          for (const asin of batchAsins) {
            const found = returnedItems[asin] || null;
            setCached(itemCache, `${partnerTag}:${asin}`, found);
            if (found) items[asin] = found;
          }
          for (const [asin, item] of Object.entries(returnedItems)) {
            if (item) {
              setCached(itemCache, `${partnerTag}:${asin}`, item);
              items[asin] = item;
            }
          }

          const returnedSearches = data.searches || {};
          for (const q of batchQueries) {
            const list = Array.isArray(returnedSearches[q]) ? returnedSearches[q] : [];
            setCached(searchCache, `${partnerTag}:${q.toLowerCase()}`, list);
            searches[q] = list;
            for (const it of list) {
              if (it?.asin) {
                setCached(itemCache, `${partnerTag}:${it.asin}`, it);
              }
            }
          }

          if (batchVarAsin) {
            const varResult: AmazonVariationsResult = {
              live: Array.isArray(data.variations) && data.variations.length > 0,
              dimensions: Array.isArray(data.dimensions) ? data.dimensions : [],
              variations: Array.isArray(data.variations) ? data.variations : [],
              reason: data.reason,
            };
            setCached(variationCache, `${partnerTag}:${batchVarAsin}`, varResult);
            dimensions = varResult.dimensions;
            variations = varResult.variations;
          }
        })
      );
    }

    await Promise.all(promises);
  }

  const live =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((list) => list.length > 0) ||
    variations.length > 0;

  return {
    live,
    items,
    searches,
    dimensions,
    variations,
    reason: live ? undefined : firstReason,
  };
}

export async function fetchAmazonVariations(
  asin: string,
  partnerTag: string = AMAZON_TAG_ES
): Promise<AmazonVariationsResult> {
  const cleanAsin = normalizeAsin(asin);
  if (!cleanAsin) {
    return { live: false, dimensions: [], variations: [] };
  }

  const cacheKey = `${partnerTag}:${cleanAsin}`;
  const cached = getCached(variationCache, cacheKey);
  if (cached) return cached;

  const data = await postAmazonApi<{
    ok?: boolean;
    live?: boolean;
    dimensions?: string[];
    variations?: AmazonVariation[];
    reason?: string;
  }>(
    {
      action: "variations",
      country: "ES",
      partner_tag: partnerTag,
      asin: cleanAsin,
    },
    `variations:${cacheKey}`,
    6000
  );

  const result: AmazonVariationsResult = {
    live: Boolean(data?.ok && Array.isArray(data.variations) && data.variations.length > 0),
    dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
    variations: Array.isArray(data?.variations) ? data.variations : [],
    reason: data?.reason,
  };
  setCached(variationCache, cacheKey, result);
  return result;
}

export async function fetchAmazonSearch(
  keywords: string,
  limit = 3,
  partnerTag: string = AMAZON_TAG_ES
): Promise<AmazonLiveItem[]> {
  const cleanQuery = normalizeQuery(keywords);
  if (!cleanQuery) return [];

  const cacheKey = `${partnerTag}:${cleanQuery.toLowerCase()}`;
  const cached = getCached(searchCache, cacheKey);
  if (cached) return cached.slice(0, limit);

  const data = await postAmazonApi<{
    ok?: boolean;
    results?: AmazonLiveItem[];
  }>(
    {
      action: "search",
      country: "ES",
      partner_tag: partnerTag,
      keywords: cleanQuery,
      limit: Math.min(Math.max(limit, 1), 6),
    },
    `search:${cacheKey}:${limit}`,
    6000
  );

  const list = Array.isArray(data?.results) ? data.results : [];
  setCached(searchCache, cacheKey, list);
  return list.slice(0, limit);
}

export function pickBestLiveItem(
  list: AmazonLiveItem[] | undefined | null
): AmazonLiveItem | null {
  if (!Array.isArray(list) || list.length === 0) return null;
  const inStockWithPrice = list.find((item) => item.in_stock && Boolean(item.price_display));
  if (inStockWithPrice) return inStockWithPrice;
  const inStock = list.find((item) => item.in_stock);
  if (inStock) return inStock;
  return list[0] || null;
}

export function formatAmazonFetchedAt(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Madrid",
    }).format(d);
  } catch {
    return null;
  }
}
