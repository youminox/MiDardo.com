import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto — ${SITE_DOMAIN}`,
  description:
    "Datos identificativos del titular legal de MiDardo.com (CARLOS EDEN LINGAN BORJA, Lima, Perú) y canal directo de contacto.",
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#f6efe9] p-7 sm:p-10">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-[#100d0c] sm:text-5xl">
            Aviso Legal y Contacto.
          </h1>
          <p className="mt-3 text-base text-[#3b332f]">
            Información legal y vías de contacto oficial de <strong>{SITE_DOMAIN}</strong>.
          </p>
        </div>

        <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-9 space-y-5 text-base leading-relaxed text-[#29221f]">
          <h2 className="text-xl font-black text-[#100d0c]">Datos del Titular</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <strong>Propietario legal:</strong> {LEGAL_OWNER.name}
            </li>
            <li>
              <strong>Domicilio:</strong> {LEGAL_OWNER.address}
            </li>
            <li>
              <strong>Dominio:</strong> {SITE_DOMAIN} ({SITE_URL})
            </li>
            <li>
              <strong>Correo electrónico de contacto:</strong>{" "}
              <a
                href={`mailto:${LEGAL_OWNER.email}`}
                className="font-black text-[#c8101a] underline"
              >
                {LEGAL_OWNER.email}
              </a>
            </li>
          </ul>

          <h2 className="text-xl font-black text-[#100d0c]">Contacto Editorial y Consultas</h2>
          <p>
            Para correcciones técnicas sobre modelos de dianas o dardos, consultas legales o
            sugerencias de contenido en <strong>{SITE_DOMAIN}</strong>, escríbenos directamente a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-black text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>{" "}
            o visita la{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-black underline">
              página oficial del propietario
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
