import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `CARLOS EDEN LINGAN BORJA (Charlie Lingan) — Propietario de ${SITE_DOMAIN}`,
  description:
    "Conoce a CARLOS EDEN LINGAN BORJA (Charlie Lingan), propietario legal, fundador y responsable editorial de MiDardo.com, nuestra misión y contacto directo.",
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
};

export default function CarlosEdenLinganBorjaPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    inLanguage: "es",
    mainEntity: {
      "@type": "Person",
      name: LEGAL_OWNER.name,
      alternateName: "Charlie Lingan",
      jobTitle: "Fundador, Propietario Legal y Responsable Editorial",
      email: LEGAL_OWNER.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lima",
        addressCountry: "PE",
      },
      sameAs: ["https://charlielingan.com"],
      worksFor: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="py-12 sm:py-16">
        <div className="wrap max-w-4xl space-y-8">
          <div className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#f6efe9] p-7 sm:p-11">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#ece0d8]">
              Transparencia Editorial · Propietario Legal
            </span>
            <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-[#100d0c] sm:text-5xl">
              {LEGAL_OWNER.name}
            </h1>
            <p className="mt-3 text-base font-semibold leading-relaxed text-[#3b332f]">
              Fundador, propietario legal y responsable editorial de <strong>{SITE_DOMAIN}</strong>,
              domiciliado en {LEGAL_OWNER.address}. Esta página acredita la titularidad transparente
              del sitio conforme a las directrices de calidad E-E-A-T de Google, Google AdSense y el
              Acuerdo Operativo de Amazon Afiliados.
            </p>
          </div>

          <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-9 space-y-5">
            <h2 className="text-2xl font-black tracking-[-0.035em] text-[#100d0c] sm:text-3xl">
              Por qué Charlie Lingan creó {SITE_DOMAIN}
            </h2>
            <p className="text-base leading-relaxed text-[#29221f]">
              Soy <strong>{LEGAL_OWNER.name}</strong> (conocido profesionalmente como{" "}
              <strong>Charlie Lingan</strong>) y creé <strong>{SITE_DOMAIN}</strong> con un
              propósito práctico muy claro: ayudar a jugadores principiantes, aficionados de casa y
              competidores de liga en España y Latinoamérica a disfrutar más del mundo de los dardos
              y comprar su equipo con criterio técnico real.
            </p>
            <p className="text-base leading-relaxed text-[#29221f]">
              Al empezar en los dardos es habitual gastar dinero en material incompatible: usar
              dardos de acero en dianas electrónicas, elegir barriles demasiado pesados para soft tip
              que parten la matriz, o comprar dianas con grapas metálicas que disparan los rebotes.
              Por eso reunimos en una sola plataforma un marcador digital de 301, 501 y Cricket, un
              recomendador técnico por peso y material, y comparativas honestas de marcas reales
              como Winmau, Target, Red Dragon, Harrows, Unicorn y Gran Board disponibles en Amazon.
            </p>
            <p className="text-base leading-relaxed text-[#29221f]">
              Puedes conocer más sobre mi trayectoria digital, proyectos editoriales y visión de
              negocio en mi sitio web oficial{" "}
              <a
                href="https://charlielingan.com"
                className="font-black text-[#c8101a] underline decoration-[#c8101a]/60 underline-offset-4 hover:text-[#100d0c]"
              >
                charlielingan.com
              </a>
              .
            </p>
          </div>

          <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-9 space-y-5">
            <h2 className="text-2xl font-black tracking-[-0.035em] text-[#100d0c]">
              Trayectoria y Respaldo Empresarial
            </h2>
            <p className="text-base leading-relaxed text-[#29221f]">
              Además de dirigir medios especializados y herramientas prácticas en español, respaldo
              mi labor editorial con experiencia directa en comercio electrónico, operación de
              marcas y gestión empresarial a través de proyectos propios:
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-[#100d0c]/12 bg-[#f6efe9] p-5">
                <p className="text-lg font-black text-[#100d0c]">You Minox</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4b423d]">
                  Proyecto especializado en comercio electrónico, posicionamiento de marca y
                  operación directa al consumidor.
                </p>
              </div>
              <div className="rounded-3xl border border-[#100d0c]/12 bg-[#f6efe9] p-5">
                <p className="text-lg font-black text-[#100d0c]">Venzzio</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4b423d]">
                  Iniciativa comercial enfocada en experiencia digital, selección curada de catálogo
                  y crecimiento orgánico sostenible.
                </p>
              </div>
              <div className="rounded-3xl border border-[#100d0c]/12 bg-[#f6efe9] p-5">
                <p className="text-lg font-black text-[#100d0c]">Proflimsa</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4b423d]">
                  Respaldo empresarial orientado a estándares operativos, abastecimiento y calidad
                  de servicio en Perú.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] bg-[#100d0c] p-7 sm:p-9 text-[#ece0d8] space-y-4">
            <h2 className="text-2xl font-black text-white">
              Contacto Directo y Responsabilidad Editorial
            </h2>
            <p className="text-sm leading-relaxed text-[#ece0d8]/85">
              Si tienes dudas sobre qué diana de sisal, diana electrónica o set de dardos de
              tungsteno elegir, detectas algún dato técnico que podamos actualizar o deseas
              comunicarte conmigo por cualquier consulta editorial o legal sobre{" "}
              <strong>{SITE_DOMAIN}</strong>, puedes escribirme directamente a:
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={`mailto:${LEGAL_OWNER.email}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#c8101a] px-6 py-3 text-sm font-black text-white hover:bg-[#a90c15] transition-colors"
              >
                ✉ {LEGAL_OWNER.email}
              </a>
              <Link
                href="/sobre-nosotros/"
                className="rounded-full border border-white/25 px-5 py-3 text-xs font-black text-white hover:bg-white/10 transition-colors"
              >
                Ver Metodología Editorial
              </Link>
              <Link
                href="/aviso-afiliados-amazon/"
                className="rounded-full border border-white/25 px-5 py-3 text-xs font-black text-white hover:bg-white/10 transition-colors"
              >
                Aviso de Afiliados Amazon
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
