import Link from "next/link";
import ReadingProgress from "@/components/ReadingProgress";
import AmazonLiveComparisonBlock from "@/components/AmazonLiveComparisonBlock";
import { getClusterById, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";
import {
  SUBTYPE_LABELS,
  type ArticleCardDTO,
  type ArticleData,
  type ArticleTable,
} from "@/lib/types";

const STATIC_PRICE_HEADER_RE = /precio|coste|pvp|€|\$/i;

function sanitizeStaticPriceColumns(table?: ArticleTable): ArticleTable | null {
  if (!table || !Array.isArray(table.headers) || !Array.isArray(table.rows) || table.rows.length === 0) {
    return null;
  }
  const keepIndices = table.headers
    .map((h, idx) => (STATIC_PRICE_HEADER_RE.test(h) ? -1 : idx))
    .filter((idx) => idx >= 0);

  if (keepIndices.length === 0) return null;
  if (keepIndices.length === table.headers.length) return table;

  return {
    caption: table.caption,
    headers: keepIndices.map((idx) => table.headers[idx]),
    rows: table.rows.map((row) => keepIndices.map((idx) => row[idx] ?? "")),
  };
}

function slugifyId(text: string, idx: number): string {
  const base = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || `seccion-${idx + 1}`;
}

export default function ArticleLayout({
  article,
  related,
  isPublished,
}: {
  article: ArticleData;
  related: ArticleCardDTO[];
  isPublished: boolean;
}) {
  const cluster = getClusterById(article.cluster);
  const showImage = Boolean(
    article.type === "transactional" && article.requiresImage && article.image
  );
  const cleanComparisonTable = sanitizeStaticPriceColumns(article.comparisonTable);

  const tocItems: { id: string; label: string }[] = [];
  if (cleanComparisonTable?.rows?.length) {
    tocItems.push({ id: "tabla-comparativa", label: "Tabla comparativa técnica" });
  }
  if (article.products && article.products.length > 0) {
    tocItems.push({
      id: "modelos-analizados",
      label:
        article.type === "transactional"
          ? article.transactionalSubtype === "single-product"
            ? "Análisis del modelo y alternativas reales"
            : "Modelos recomendados en Amazon"
          : "Equipamiento de dardos recomendado",
    });
  }
  article.sections.forEach((sec, idx) => {
    tocItems.push({ id: sec.id || slugifyId(sec.heading, idx), label: sec.heading });
  });
  if (article.buyersGuide?.heading) {
    tocItems.push({ id: "guia-de-compra", label: article.buyersGuide.heading });
  }
  if (article.faqs?.length) {
    tocItems.push({ id: "preguntas-frecuentes", label: "Preguntas frecuentes" });
  }

  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const schemaGraph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        ...(cluster
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: cluster.shortName,
                item: `${SITE_URL}/categoria/${cluster.id}/`,
              },
              { "@type": "ListItem", position: 3, name: article.title, item: canonicalUrl },
            ]
          : [{ "@type": "ListItem", position: 2, name: article.title, item: canonicalUrl }]),
      ],
    },
    {
      "@type": "Article",
      headline: article.title,
      description: article.metaDescription,
      inLanguage: "es",
      datePublished: article.publishedAt || article.releaseAt,
      dateModified: article.updatedAt || article.releaseAt,
      mainEntityOfPage: canonicalUrl,
      ...(showImage && article.image ? { image: [`${SITE_URL}${article.image}`] } : {}),
      author: {
        "@type": "Person",
        name: LEGAL_OWNER.name,
        alternateName: "Charlie Lingan",
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  ];

  if (
    article.type === "transactional" &&
    article.products &&
    article.products.length > 1 &&
    (article.transactionalSubtype === "top-ranking" ||
      article.transactionalSubtype === "product-type" ||
      article.transactionalSubtype === "brand" ||
      article.transactionalSubtype === "vs-comparison")
  ) {
    schemaGraph.push({
      "@type": "ItemList",
      name: article.title,
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      numberOfItems: article.products.length,
      itemListElement: article.products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
      })),
    });
  }

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ "@context": "https://schema.org", "@graph": schemaGraph }),
        }}
      />

      <article className="pb-16">
        <header className="border-b border-[#100d0c]/12 bg-[#f6efe9] pt-8 pb-10 sm:pt-12 sm:pb-14">
          <div className="wrap">
            <nav
              aria-label="Migas de pan"
              className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5b504a]"
            >
              <Link href="/" className="hover:text-[#c8101a]">
                Inicio
              </Link>
              <span>/</span>
              {cluster && (
                <>
                  <Link href={`/categoria/${cluster.id}/`} className="hover:text-[#c8101a]">
                    {cluster.shortName}
                  </Link>
                  <span>/</span>
                </>
              )}
              <span className="text-[#100d0c] line-clamp-1">{article.title}</span>
            </nav>

            <div
              className={`mt-6 grid gap-8 ${
                showImage ? "lg:grid-cols-12 lg:items-center" : "max-w-4xl"
              }`}
            >
              <div className={showImage ? "min-w-0 lg:col-span-7" : ""}>
                <div className="flex flex-wrap items-center gap-2">
                  {cluster && (
                    <Link
                      href={`/categoria/${cluster.id}/`}
                      className="rounded-full bg-[#100d0c] px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#ece0d8]"
                    >
                      {cluster.icon} {cluster.shortName}
                    </Link>
                  )}
                  {article.type === "transactional" && article.transactionalSubtype ? (
                    <span className="rounded-full bg-[#c8101a] px-3 py-1 text-[11px] font-black text-white">
                      {SUBTYPE_LABELS[article.transactionalSubtype]}
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#0a2a9c] px-3 py-1 text-[11px] font-black text-white">
                      Guía Técnica de Dardos
                    </span>
                  )}
                  <span className="text-xs font-semibold text-[#5b504a]">
                    {article.readTime} · {article.releaseAt}
                  </span>
                  {!isPublished && (
                    <span className="rounded-full bg-amber-900 px-2.5 py-0.5 text-[10px] font-black text-amber-100">
                      Programado ({article.releaseAt})
                    </span>
                  )}
                </div>

                <h1 className="mt-4 text-3xl font-black leading-[0.96] tracking-[-0.045em] text-[#100d0c] sm:text-5xl">
                  {article.title}
                </h1>

                <p className="mt-4 text-base leading-relaxed text-[#3b332f]">
                  {article.metaDescription}
                </p>

                {article.dartSpecBadge && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {article.dartSpecBadge.typicalWeight && (
                      <span className="rounded-full border border-[#100d0c]/15 bg-white px-3 py-1 text-xs font-black text-[#100d0c]">
                        Peso ref.: {article.dartSpecBadge.typicalWeight}
                      </span>
                    )}
                    {article.dartSpecBadge.tipOrBoardType && (
                      <span className="rounded-full border border-[#100d0c]/15 bg-white px-3 py-1 text-xs font-black text-[#100d0c]">
                        Modalidad: {article.dartSpecBadge.tipOrBoardType}
                      </span>
                    )}
                    {article.dartSpecBadge.materialOrTungsten && (
                      <span className="rounded-full border border-[#100d0c]/15 bg-white px-3 py-1 text-xs font-black text-[#100d0c]">
                        Material: {article.dartSpecBadge.materialOrTungsten}
                      </span>
                    )}
                    {article.dartSpecBadge.recommendedLevel && (
                      <span className="rounded-full border border-[#100d0c]/15 bg-white px-3 py-1 text-xs font-black text-[#0a2a9c]">
                        Nivel: {article.dartSpecBadge.recommendedLevel}
                      </span>
                    )}
                  </div>
                )}

                <p className="mt-5 rounded-2xl border border-[#100d0c]/10 bg-white/80 px-4 py-2.5 text-xs leading-relaxed text-[#4b423d]">
                  <strong>Transparencia editorial:</strong> Como Afiliado de Amazon, MiDardo.com
                  puede percibir una comisión por compras cualificadas realizadas a través de los
                  enlaces verificados hacia Amazon España y Amazon USA/Latam, sin coste adicional
                  para ti.{" "}
                  <Link
                    href="/aviso-afiliados-amazon/"
                    className="font-black text-[#100d0c] underline"
                  >
                    Ver aviso
                  </Link>
                  .
                </p>
              </div>

              {showImage && article.image && (
                <div className="min-w-0 lg:col-span-5">
                  <div className="overflow-hidden rounded-[2rem] border-4 border-white bg-white shadow-xl">
                    <img
                      src={article.image}
                      alt={article.imageAlt || article.title}
                      width={article.imageWidth || 840}
                      height={article.imageHeight || 560}
                      className="h-auto w-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="wrap mt-10 grid gap-10 lg:grid-cols-12">
          <div className="min-w-0 space-y-10 lg:col-span-8">
            <section className="rounded-[2rem] border-2 border-[#100d0c] bg-white p-6 sm:p-7 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#c8101a] text-xs font-black text-white">
                  🎯
                </span>
                <p className="text-xs font-black uppercase tracking-wider text-[#100d0c]">
                  {article.type === "transactional"
                    ? "Veredicto Rápido y Puntos Clave"
                    : "Respuesta Directa Verificada"}
                </p>
              </div>
              <p className="mt-3 text-[17px] font-semibold leading-relaxed text-[#100d0c]">
                {article.directAnswer}
              </p>
              {article.dartSpecBadge?.keyAlert && (
                <div className="mt-4 rounded-2xl bg-[#f6efe9] px-4 py-3 text-xs font-semibold text-[#3b332f]">
                  <strong className="text-[#c8101a]">Clave técnica en diana:</strong>{" "}
                  {article.dartSpecBadge.keyAlert}
                </div>
              )}
            </section>

            {tocItems.length > 0 && (
              <details className="rounded-3xl border border-[#100d0c]/12 bg-white p-5 lg:hidden">
                <summary className="cursor-pointer text-sm font-black text-[#100d0c]">
                  Índice de contenidos ({tocItems.length} secciones)
                </summary>
                <ol className="mt-3 space-y-2 text-xs font-semibold text-[#4b423d]">
                  {tocItems.map((item, idx) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="hover:text-[#c8101a] hover:underline">
                        {idx + 1}. {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            )}

            {cleanComparisonTable && cleanComparisonTable.rows.length > 0 && (
              <section id="tabla-comparativa" className="scroll-mt-24">
                <h2 className="text-2xl font-black tracking-[-0.035em] text-[#100d0c] sm:text-3xl">
                  {cleanComparisonTable.caption || "Tabla Comparativa de Especificaciones"}
                </h2>
                <div className="mt-4 md-table-wrap">
                  <table className="md-table">
                    <thead>
                      <tr>
                        {cleanComparisonTable.headers.map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {cleanComparisonTable.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={cIdx === 0 ? "font-black text-[#100d0c]" : ""}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {article.products && article.products.length > 0 && (
              <AmazonLiveComparisonBlock
                products={article.products}
                heading={
                  article.type === "transactional"
                    ? article.transactionalSubtype === "single-product"
                      ? "Análisis Detallado del Modelo y Alternativas en Amazon"
                      : "Modelos Analizados y Recomendados en Amazon"
                    : "Equipamiento de Dardos Recomendado en Amazon"
                }
              />
            )}

            {article.sections.map((sec, idx) => {
              const secId = sec.id || slugifyId(sec.heading, idx);
              return (
                <section key={secId} id={secId} className="scroll-mt-24 space-y-4">
                  {sec.level === 3 ? (
                    <h3 className="text-xl font-black tracking-[-0.03em] text-[#100d0c] sm:text-2xl">
                      {sec.heading}
                    </h3>
                  ) : (
                    <h2 className="text-2xl font-black tracking-[-0.035em] text-[#100d0c] sm:text-3xl">
                      {sec.heading}
                    </h2>
                  )}

                  {sec.paragraphs?.map((para, pIdx) => (
                    <p key={pIdx} className="text-[17px] leading-relaxed text-[#29221f]">
                      {para}
                    </p>
                  ))}

                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="space-y-2.5 rounded-3xl border border-[#100d0c]/12 bg-white p-5 text-[15px] text-[#29221f]">
                      {sec.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2.5">
                          <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#c8101a] text-[10px] font-black text-white">
                            ✓
                          </span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {sec.callout && (
                    <div className="rounded-3xl border-l-4 border-[#c8101a] bg-[#f6efe9] p-5">
                      <p className="text-xs font-black uppercase tracking-wider text-[#c8101a]">
                        {sec.callout.label}
                      </p>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[#29221f]">
                        {sec.callout.text}
                      </p>
                    </div>
                  )}

                  {(() => {
                    const cleanSecTable = sanitizeStaticPriceColumns(sec.table);
                    if (!cleanSecTable || cleanSecTable.rows.length === 0) return null;
                    return (
                      <div className="md-table-wrap">
                        <table className="md-table">
                          <thead>
                            <tr>
                              {cleanSecTable.headers.map((h) => (
                                <th key={h}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {cleanSecTable.rows.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={cIdx === 0 ? "font-black text-[#100d0c]" : ""}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  })()}
                </section>
              );
            })}

            {article.buyersGuide && article.buyersGuide.paragraphs?.length > 0 && (
              <section
                id="guia-de-compra"
                className="scroll-mt-24 rounded-[2rem] border border-[#100d0c]/12 bg-white p-6 sm:p-8 space-y-4"
              >
                <span className="text-xs font-black uppercase tracking-wider text-[#7a4a00]">
                  Criterios Técnicos de Compra
                </span>
                <h2 className="text-2xl font-black tracking-[-0.035em] text-[#100d0c] sm:text-3xl">
                  {article.buyersGuide.heading}
                </h2>
                {article.buyersGuide.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-[17px] leading-relaxed text-[#29221f]">
                    {p}
                  </p>
                ))}
              </section>
            )}

            {article.faqs && article.faqs.length > 0 && (
              <section id="preguntas-frecuentes" className="scroll-mt-24 space-y-4">
                <h2 className="text-2xl font-black tracking-[-0.035em] text-[#100d0c] sm:text-3xl">
                  Preguntas Frecuentes
                </h2>
                <div className="space-y-3">
                  {article.faqs.map((faq) => (
                    <details
                      key={faq.question}
                      className="group rounded-3xl border border-[#100d0c]/12 bg-white p-5 open:border-[#c8101a]/50"
                    >
                      <summary className="flex cursor-pointer items-center justify-between gap-4 text-base font-black text-[#100d0c] list-none">
                        <span>{faq.question}</span>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ece0d8] text-sm font-black transition-transform group-open:rotate-45">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-[15px] leading-relaxed text-[#3b332f]">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            <section className="rounded-[2rem] border border-[#100d0c]/12 bg-[#f6efe9] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-[#7a4a00]">
                    Revisión Editorial Independiente · {SITE_NAME}
                  </p>
                  <p className="mt-1 text-lg font-black text-[#100d0c]">
                    Equipo Especializado dirigido por {LEGAL_OWNER.name}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#3b332f]">
                    Verificamos densidad de sisal africano, grosor de alambre sin grapas, porcentaje
                    real de tungsteno (80%–97%), diámetros de barril en milímetros y compatibilidad
                    de roscas 2BA / Swiss Point en modelos de Winmau, Target, Red Dragon, Harrows,
                    Unicorn, Gran Board y Karella antes de recomendar cada equipo.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/sobre-nosotros/"
                    className="rounded-full bg-[#100d0c] px-4 py-2 text-xs font-black text-[#ece0d8]"
                  >
                    Metodología Editorial
                  </Link>
                  <Link
                    href="/carlos-eden-lingan-borja/"
                    className="rounded-full border border-[#100d0c]/20 bg-white px-4 py-2 text-xs font-black text-[#100d0c]"
                  >
                    Ver Propietario
                  </Link>
                </div>
              </div>
            </section>
          </div>

          <aside className="min-w-0 space-y-6 lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              {tocItems.length > 0 && (
                <div className="hidden rounded-3xl border border-[#100d0c]/12 bg-white p-5 lg:block">
                  <p className="text-xs font-black uppercase tracking-wider text-[#100d0c]">
                    En esta guía
                  </p>
                  <ol className="mt-3 space-y-2 text-xs font-semibold text-[#4b423d]">
                    {tocItems.map((item, idx) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="block rounded-lg px-2 py-1 hover:bg-[#f6efe9] hover:text-[#c8101a] transition-colors"
                        >
                          {idx + 1}. {item.label}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="rounded-3xl bg-[#100d0c] p-6 text-[#ece0d8]">
                <p className="text-xs font-black uppercase tracking-wider text-[#c8101a]">
                  Herramientas Interactivas
                </p>
                <p className="mt-1.5 text-xl font-black text-white">
                  Marcador 501 y Recomendador
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#ece0d8]/80">
                  Lleva tus partidas de 301, 501 y Cricket con cierres automáticos o filtra tus
                  dardos ideales según peso, material y diana.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href="/marcador/"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white hover:bg-[#a90c15] transition-colors"
                  >
                    <span>Abrir Marcador →</span>
                  </Link>
                  <Link
                    href="/recomendador/"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs font-black text-white hover:bg-white/10 transition-colors"
                  >
                    <span>Recomendador</span>
                  </Link>
                </div>
              </div>

              {related.length > 0 && (
                <div className="rounded-3xl border border-[#100d0c]/12 bg-white p-5">
                  <p className="text-xs font-black uppercase tracking-wider text-[#100d0c]">
                    Guías y Comparativas Relacionadas
                  </p>
                  <ul className="mt-3 space-y-3">
                    {related.map((rel) => (
                      <li
                        key={rel.slug}
                        className="border-b border-[#100d0c]/10 pb-3 last:border-none last:pb-0"
                      >
                        <Link href={`/${rel.slug}/`} className="group block">
                          <span className="text-[10px] font-black uppercase text-[#7a4a00]">
                            {rel.type === "transactional" && rel.transactionalSubtype
                              ? SUBTYPE_LABELS[rel.transactionalSubtype]
                              : "Guía Informativa"}
                          </span>
                          <p className="mt-0.5 text-sm font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a] transition-colors">
                            {rel.title}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </article>
    </>
  );
}
