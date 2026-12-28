import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial — ${SITE_DOMAIN}`,
  description:
    "Conoce cómo investigamos, comparamos y evaluamos dianas de sisal, dianas electrónicas, dardos de tungsteno y accesorios en MiDardo.com con rigor técnico y transparencia.",
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-8">
        <div className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#f6efe9] p-7 sm:p-10">
          <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#ece0d8]">
            Metodología Editorial E-E-A-T
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-[#100d0c] sm:text-5xl">
            Cómo Investigamos y Evaluamos en {SITE_DOMAIN}.
          </h1>
          <p className="mt-3 text-base text-[#3b332f]">
            Proyecto independiente dirigido por{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-black text-[#100d0c] underline decoration-[#c8101a]"
            >
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}) dedicado a explicar el mundo de los dardos en español con
            precisión técnica y cero relleno comercial.
          </p>
        </div>

        <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-9 space-y-5">
          <h2 className="text-2xl font-black text-[#100d0c]">
            1. Criterios Técnicos de Evaluación de Equipamiento
          </h2>
          <p className="text-base leading-relaxed text-[#29221f]">
            Cada modelo de diana, dardo de tungsteno, sistema integrado de pluma o aro de luz LED
            analizado en {SITE_DOMAIN} se evalúa bajo parámetros verificables:
          </p>
          <ul className="space-y-2.5 text-sm text-[#3b332f]">
            <li>
              <strong>Dianas de sisal (Steel Tip):</strong> origen y compactación del sisal (Kenia /
              Madagascar), perfil y ángulo del alambre sin grapas, sistema de nivelación (Rota-Lock
              / Rotafix) y contraste del anillo numérico.
            </li>
            <li>
              <strong>Dianas electrónicas y Smartboards:</strong> tamaño oficial de 15.5 pulgadas,
              segmentos de 2 vs 3 agujeros, insonorización acústica para pisos, estabilidad de la
              conexión Bluetooth/app y disponibilidad de recambios.
            </li>
            <li>
              <strong>Dardos de acero y soft tip:</strong> porcentaje real de tungsteno (80%, 85%,
              90%, 95%, 97%), longitud y diámetro del barril en milímetros, tipo de agarre (anillado,
              razor, pixel), equilibrio y compatibilidad de puntas (2BA / Swiss Point).
            </li>
          </ul>

          <h2 className="pt-3 text-2xl font-black text-[#100d0c]">
            2. Independencia Editorial y Afiliación Transparente
          </h2>
          <p className="text-base leading-relaxed text-[#29221f]">
            Ninguna marca paga por aparecer en primer lugar en nuestros rankings. Financiaremos el
            proyecto y nuestras herramientas gratuitas (Marcador 301/501/Cricket y Recomendador) a
            través del Programa de Afiliados de Amazon y publicidad contextual de Google AdSense,
            señalizando siempre cada enlace comercial con total claridad.
          </p>

          <div className="flex flex-wrap gap-4 pt-3">
            <Link href="/carlos-eden-lingan-borja/" className="btn">
              Conocer al Propietario
            </Link>
            <Link href="/marcador/" className="more">
              Probar Marcador 501 / Cricket
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
