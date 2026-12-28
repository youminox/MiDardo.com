import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { ITEMS_PER_HUB_PAGE, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const pageNum = Math.max(1, Number(page) || 1);
  return {
    title: `Guías y Comparativas de Dardos — Página ${pageNum} | ${SITE_DOMAIN}`,
    description:
      "Índice paginado de todas las comparativas de dianas, dardos de tungsteno, accesorios y guías técnicas publicadas en MiDardo.com.",
    alternates: {
      canonical: pageNum <= 1 ? `${SITE_URL}/guias/` : `${SITE_URL}/guias/pagina/${pageNum}/`,
    },
  };
}

export default async function GuiasPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageNum = Number(page);
  const published = getPublishedArticleIndex().sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  const totalPages = Math.max(1, Math.ceil(published.length / ITEMS_PER_HUB_PAGE));
  if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) notFound();

  return (
    <ClusterHubView
      title="Todas las Guías y Comparativas de Dardos."
      subtitle="Análisis técnicos verificados de modelos reales en Amazon España y USA/Latam junto a guías de reglas 501/301/Cricket, cierres matemáticos y entrenamiento."
      badge="Archivo Editorial Activo · MiDardo.com"
      articles={published}
      currentPage={pageNum}
      basePath="/guias"
    />
  );
}
