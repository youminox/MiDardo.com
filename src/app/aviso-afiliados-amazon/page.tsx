import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon — ${SITE_DOMAIN}`,
  description:
    "Declaración transparente de participación en el Programa de Afiliados de Amazon España y Amazon USA en MiDardo.com.",
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#f6efe9] p-7 sm:p-10">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-[#100d0c] sm:text-5xl">
            Aviso de Afiliados de Amazon.
          </h1>
          <p className="mt-3 text-sm font-semibold text-[#3b332f]">
            Titular: {LEGAL_OWNER.name} · {LEGAL_OWNER.address} · {LEGAL_OWNER.email}
          </p>
        </div>

        <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-9 space-y-4 text-base leading-relaxed text-[#29221f]">
          <p>
            <strong>{SITE_DOMAIN}</strong>, propiedad de <strong>{LEGAL_OWNER.name}</strong>,
            domiciliado en {LEGAL_OWNER.address}, participa en el{" "}
            <strong>Programa de Afiliados de Amazon EU</strong> (<code>amazon.es</code>, ID de
            rastreo <code>charlielingan-21</code>) y en el{" "}
            <strong>Amazon Services LLC Associates Program</strong> (<code>amazon.com</code>, ID de
            rastreo <code>charlielingan-20</code>), programas de publicidad para afiliados diseñados
            para ofrecer a sitios web un modo de obtener comisiones por publicidad mediante enlaces
            a Amazon.es y Amazon.com.
          </p>
          <p>
            <strong>En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables.</strong>
          </p>
          <p>
            El uso de estos enlaces salientes (marcados técnicamente con{" "}
            <code>rel=&quot;nofollow sponsored&quot;</code>) <strong>no supone ningún coste adicional</strong>{" "}
            para el comprador. Los precios, la disponibilidad de stock, los gastos de envío y las
            garantías mostradas en la tienda final dependen exclusivamente de Amazon y del vendedor
            correspondiente en el momento de la compra.
          </p>
          <p>
            Si tienes cualquier consulta sobre nuestra política de afiliación, puedes escribir
            directamente a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-black text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>{" "}
            o visitar la página del{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-black underline">
              propietario legal
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
