import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías y Comparativas de Dardos — ${SITE_DOMAIN}`,
  description:
    "Explora todas las comparativas de dianas de sisal, dianas electrónicas, dardos de tungsteno, plumas, iluminación LED y guías de reglas y técnica publicadas en MiDardo.com.",
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default function GuiasPage() {
  const published = getPublishedArticleIndex().sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  return (
    <ClusterHubView
      title="Todas las Guías y Comparativas de Dardos."
      subtitle="Análisis técnicos verificados de modelos reales en Amazon España y USA/Latam junto a guías de reglas 501/301/Cricket, cierres matemáticos y entrenamiento."
      badge="Archivo Editorial Activo · MiDardo.com"
      articles={published}
      currentPage={1}
      basePath="/guias"
    />
  );
}
