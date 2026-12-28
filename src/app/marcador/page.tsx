import type { Metadata } from "next";
import Link from "next/link";
import DartsScoreboard from "@/components/DartsScoreboard";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Marcador Digital de Dardos Online (301, 501 y Cricket) — ${SITE_DOMAIN}`,
  description:
    "Marcador de dardos gratuito online para partidas de 301, 501 (Double Out con calculadora de cierres desde 170 y media de 3 dardos) y Cricket estándar o Cut-Throat hasta 4 jugadores.",
  alternates: { canonical: `${SITE_URL}/marcador/` },
};

export default function MarcadorPage() {
  return (
    <>
      <DartsScoreboard standalone />

      <section className="pb-16">
        <div className="wrap max-w-4xl">
          <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-9 space-y-4">
            <h1 className="text-2xl font-black tracking-[-0.035em] text-[#100d0c] sm:text-3xl">
              Cómo usar el Marcador de Dardos 301, 501 y Cricket
            </h1>
            <p className="text-base leading-relaxed text-[#3b332f]">
              Elige la modalidad arriba (<strong>501</strong>, <strong>301</strong>,{" "}
              <strong>Cricket</strong> o <strong>Cut-Throat</strong>) y el número de jugadores (de 1
              para entrenar solo a 4 para partidas en casa). Pulsa primero el multiplicador (Simple,
              Doble o Triple) y después el número impactado. Si juegas con cierre oficial{" "}
              <strong>Double Out</strong>, el marcador detecta automáticamente cualquier{" "}
              <em>Bust</em> y te sugiere en tiempo real la ruta matemática de cierre desde 170
              puntos.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/recomendador/" className="btn">
                Recomendador de Dardos
              </Link>
              <Link href="/categoria/reglas-juegos-competicion/" className="more">
                Ver reglas oficiales de 501 y Cricket
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
