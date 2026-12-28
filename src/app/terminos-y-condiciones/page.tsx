import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Términos y Condiciones — ${SITE_DOMAIN}`,
  description:
    "Condiciones generales de uso de los contenidos, herramientas interactivas y enlaces comerciales en MiDardo.com.",
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosCondicionesPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#f6efe9] p-7 sm:p-10">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-[#100d0c] sm:text-5xl">
            Términos y Condiciones de Uso.
          </h1>
          <p className="mt-3 text-sm font-semibold text-[#3b332f]">
            Propiedad de {LEGAL_OWNER.name} · {LEGAL_OWNER.address}
          </p>
        </div>

        <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-9 space-y-5 text-base leading-relaxed text-[#29221f]">
          <h2 className="text-xl font-black text-[#100d0c]">1. Objeto del Sitio Web</h2>
          <p>
            <strong>{SITE_DOMAIN}</strong>, propiedad de <strong>{LEGAL_OWNER.name}</strong>{" "}
            (domiciliado en {LEGAL_OWNER.address}, correo {LEGAL_OWNER.email}), ofrece guías
            informativas sobre reglas, técnica y entrenamiento de dardos, un marcador interactivo de
            301/501/Cricket, un recomendador técnico y comparativas de productos disponibles en
            Amazon.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">2. Propiedad Intelectual</h2>
          <p>
            Todos los textos, tablas técnicas, código de las herramientas interactivas y diseño
            editorial son propiedad de {LEGAL_OWNER.name}. Las marcas comerciales de equipamiento
            mencionadas (Winmau, Target Darts, Red Dragon, Harrows, Unicorn, Gran Board, Karella,
            Viper, Arachnid, Mission, Condor, L-Style, Cuesoul, entre otras) pertenecen a sus
            respectivos titulares y se citan únicamente con fines descriptivos y comparativos.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">3. Limitación de Responsabilidad</h2>
          <p>
            {SITE_DOMAIN} no vende productos directamente ni gestiona pedidos, envíos o devoluciones.
            Toda transacción se realiza en la plataforma de destino (Amazon.es o Amazon.com) bajo
            sus propias condiciones de venta. El usuario es responsable de instalar cualquier diana
            de manera segura y supervisar el uso de dardos de punta de acero.
          </p>
        </div>
      </div>
    </section>
  );
}
