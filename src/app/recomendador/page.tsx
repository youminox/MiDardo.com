import type { Metadata } from "next";
import Link from "next/link";
import DartsRecommender from "@/components/DartsRecommender";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Recomendador de Dardos y Dianas según Peso, Material y Nivel — ${SITE_DOMAIN}`,
  description:
    "Encuentra tus dardos de tungsteno y diana ideal (sisal acero o electrónica) según peso, material, nivel de experiencia y presupuesto con comparativas reales en Amazon España y Latam.",
  alternates: { canonical: `${SITE_URL}/recomendador/` },
};

export default function RecomendadorPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);

  return (
    <>
      <DartsRecommender publishedSlugs={publishedSlugs} standalone />

      <section className="pb-16">
        <div className="wrap max-w-4xl">
          <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-9 space-y-4">
            <h1 className="text-2xl font-black tracking-[-0.035em] text-[#100d0c] sm:text-3xl">
              Criterios técnicos para acertar con tu primer o siguiente set de dardos
            </h1>
            <p className="text-base leading-relaxed text-[#3b332f]">
              El error más frecuente al comprar dardos en Amazon es mezclar puntas de acero con
              dianas electrónicas o elegir barriles de latón demasiado gruesos que impiden agrupar en
              el Triple 20. En diana de sisal, un juego de <strong>22g a 24g</strong> con{" "}
              <strong>85%–90% de tungsteno</strong> (como Red Dragon Javelin, Target Bolide o Winmau
              MvG) es la elección más segura; en diana electrónica, respeta siempre el límite de{" "}
              <strong>18g</strong> (máximo 20g) con rosca 2BA.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/marcador/" className="btn">
                Abrir Marcador 501 / Cricket
              </Link>
              <Link href="/guias/" className="more">
                Explorar todas las comparativas
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
