"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";

interface ChatRecommendedProduct {
  id: string;
  asin?: string | null;
  title: string;
  badge?: string | null;
  reason?: string | null;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean;
  live?: boolean;
  region?: AmazonStoreRegion;
  fetched_at?: string | null;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor de dardos de MiDardo.com. Dime si juegas en diana de sisal (acero) o electrónica (plástico), tu nivel y tu presupuesto, y te recomiendo los dardos, diana o accesorios exactos en Amazon.";

const INITIAL_SUGGESTIONS = [
  "¿Winmau Blade 6 Dual Core o Triple Core para casa?",
  "¿Qué dardos de tungsteno recomiendas para principiantes?",
  "¿Gran Board 3s o Karella CB-90 para jugar en piso sin ruido?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("midardo-visitor");
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegionChange = (e: Event) => {
      const detail = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("midardo-region-change", onRegionChange);

    try {
      let vid = localStorage.getItem("midardo_visitor_id");
      if (!vid) {
        vid = `md-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("midardo_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener("midardo-region-change", onRegionChange);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function trackProductClick(prod: ChatRecommendedProduct) {
    try {
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          action: "track_click",
          session_id: sessionId,
          visitor_id: visitorId,
          article_slug: prod.asin || prod.id,
          article_title: prod.title,
          category: "chat_product",
          target_url: prod.url,
          page_url: window.location.href,
        }),
      }).catch(() => {});
    } catch {
      // ignore
    }
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    const currentRegion = detectUserAmazonRegion();
    setRegion(currentRegion);
    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: currentRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        const recProducts: ChatRecommendedProduct[] = Array.isArray(data.recommended_products)
          ? data.recommended_products
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recProducts,
          },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Prueba en unos segundos o usa nuestro Recomendador Interactivo de Dardos en MiDardo.com/recomendador/.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto, prueba el Recomendador de Dardos o el Marcador 501/Cricket en la portada.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open ? (
        <div className="flex h-[540px] w-[375px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-[#100d0c]/15 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#100d0c] px-4 py-3 text-[#ece0d8]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c8101a] text-sm font-black text-white">
                🎯
              </span>
              <div>
                <p className="text-sm font-black leading-tight text-white">Asesor MiDardo</p>
                <p className="text-[10px] font-semibold text-[#ece0d8]/80">
                  En línea · Dianas, Tungsteno &amp; Amazon {region === "ES" ? "ES" : "US/Latam"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="cursor-pointer rounded-lg px-2 py-1 text-xs text-[#ece0d8] hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#f6efe9] p-3.5 text-xs">
            {messages.map((m, idx) => {
              const products = m.recommended_products || [];
              const hasAnyLiveES = products.some(
                (p) => region === "ES" && p.live === true && Boolean(p.price_display)
              );

              return (
                <div
                  key={idx}
                  className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-[#100d0c] text-[#ece0d8]"
                        : "border border-[#100d0c]/12 bg-white text-[#100d0c] shadow-xs"
                    }`}
                  >
                    {m.content}
                  </div>

                  {m.role === "assistant" && products.length > 0 && (
                    <div className="mt-2 w-[94%] space-y-2">
                      {products.map((prod) => {
                        const imgKey = `${idx}-${prod.id}`;
                        const showLivePrice = Boolean(
                          region === "ES" && prod.live === true && prod.price_display
                        );
                        const showPhoto = Boolean(
                          prod.image_url && !failedImages[imgKey]
                        );

                        return (
                          <div
                            key={imgKey}
                            className="rounded-2xl border border-[#100d0c]/12 bg-white p-2.5 shadow-xs"
                          >
                            <div className="flex items-start gap-2.5">
                              {showPhoto && prod.image_url && (
                                <a
                                  href={prod.url}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  onClick={() => trackProductClick(prod)}
                                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5"
                                >
                                  <img
                                    src={prod.image_url}
                                    alt={prod.title}
                                    loading="lazy"
                                    onError={() =>
                                      setFailedImages((prev) => ({ ...prev, [imgKey]: true }))
                                    }
                                    className="max-h-full max-w-full object-contain"
                                  />
                                </a>
                              )}

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1">
                                  {prod.badge && (
                                    <span className="rounded-full bg-[#ece0d8] px-2 py-0.5 text-[9px] font-black uppercase text-[#100d0c]">
                                      {prod.badge}
                                    </span>
                                  )}
                                  {showLivePrice && prod.in_stock && !prod.is_out_of_stock && (
                                    <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-black text-emerald-800">
                                      ✓ En stock
                                    </span>
                                  )}
                                  {region === "ES" && prod.live === true && prod.is_out_of_stock && (
                                    <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-black text-amber-900">
                                      Sin stock
                                    </span>
                                  )}
                                </div>

                                <p className="mt-1 line-clamp-2 text-[12px] font-black leading-snug text-[#100d0c]">
                                  {prod.title}
                                </p>

                                {prod.reason && (
                                  <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#4b423d]">
                                    {prod.reason}
                                  </p>
                                )}

                                {showLivePrice && prod.price_display && (
                                  <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
                                    <span className="text-sm font-black text-[#100d0c]">
                                      {prod.price_display}
                                    </span>
                                    {prod.list_price_display &&
                                      prod.list_price_display !== prod.price_display && (
                                        <span className="text-[10px] text-[#5b504a] line-through">
                                          {prod.list_price_display}
                                        </span>
                                      )}
                                    {typeof prod.savings_percentage === "number" &&
                                      prod.savings_percentage > 0 && (
                                        <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[9px] font-black text-white">
                                          -{prod.savings_percentage}%
                                        </span>
                                      )}
                                  </div>
                                )}

                                <a
                                  href={prod.url}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  onClick={() => trackProductClick(prod)}
                                  className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#c8101a] px-3 py-1 text-[10px] font-black text-white transition-colors hover:bg-[#a90c15]"
                                >
                                  <span>
                                    {showLivePrice
                                      ? "Ver en Amazon.es"
                                      : region === "ES"
                                        ? "Ver precio en Amazon.es"
                                        : "Ver en Amazon USA/Latam"}
                                  </span>
                                  <span>→</span>
                                </a>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      {hasAnyLiveES && (
                        <p className="px-1 text-[9px] text-[#5b504a]">
                          * Precios y stock en vivo de Amazon.es sujetos a cambios.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#100d0c]/12 bg-white px-3.5 py-2 text-xs text-[#5b504a]">
                  Analizando configuración de dardos…
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && !loading && (
            <div className="flex gap-1.5 overflow-x-auto border-t border-[#100d0c]/10 bg-white px-3 py-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="shrink-0 cursor-pointer rounded-full border border-[#100d0c]/15 bg-[#f6efe9] px-3 py-1 text-[11px] font-semibold text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#100d0c]/10 bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregunta sobre dardos, pesos o dianas..."
              className="flex-1 rounded-full border border-[#100d0c]/15 bg-[#f6efe9] px-3.5 py-2 text-xs text-[#100d0c] outline-none focus:border-[#c8101a]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="cursor-pointer rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white hover:bg-[#a90c15] disabled:opacity-40"
            >
              Enviar
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir chat de asesoría de dardos"
          className="flex cursor-pointer items-center gap-2 rounded-full bg-[#100d0c] px-4 py-3 text-xs font-black text-white shadow-xl transition-transform hover:scale-105 hover:bg-[#c8101a]"
        >
          <span className="text-base">🎯</span>
          <span>Asesor de Dardos</span>
        </button>
      )}
    </div>
  );
}
