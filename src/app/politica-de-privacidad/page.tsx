import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Política de Privacidad — ${SITE_DOMAIN}`,
  description:
    "Política de privacidad, cookies, Google AdSense, Amazon Afiliados y chat de consultas en MiDardo.com, propiedad de CARLOS EDEN LINGAN BORJA.",
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#f6efe9] p-7 sm:p-10">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-[#100d0c] sm:text-5xl">
            Política de Privacidad.
          </h1>
          <p className="mt-3 text-sm font-semibold text-[#3b332f]">
            Responsable: {LEGAL_OWNER.name} · {LEGAL_OWNER.address} · {LEGAL_OWNER.email}
          </p>
        </div>

        <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-9 space-y-5 text-base leading-relaxed text-[#29221f]">
          <h2 className="text-xl font-black text-[#100d0c]">1. Identidad del Responsable</h2>
          <p>
            El sitio web <strong>{SITE_DOMAIN}</strong> pertenece a{" "}
            <strong>{LEGAL_OWNER.name}</strong>, domiciliado en {LEGAL_OWNER.address}, con correo
            electrónico de contacto{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-black text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">2. Datos Recopilados y Finalidad</h2>
          <p>
            En {SITE_DOMAIN} no solicitamos registro obligatorio ni datos bancarios. El marcador
            digital de 301/501/Cricket y el recomendador de dardos se ejecutan localmente en tu
            navegador. Únicamente almacenamos en <code>localStorage</code> tu preferencia de tienda
            Amazon (España o USA/Latam) y un identificador anónimo de sesión si decides utilizar el
            chat online de asesoría técnica para responder tus consultas sobre dardos.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">
            3. Google AdSense, Cookies y Enlaces de Terceros
          </h2>
          <p>
            Este sitio utiliza Google AdSense para mostrar anuncios relevantes y enlaces del
            Programa de Afiliados de Amazon. Proveedores terceros, incluido Google, utilizan cookies
            para mostrar anuncios basados en visitas anteriores del usuario a este u otros sitios
            web. Puedes gestionar o inhabilitar la publicidad personalizada desde la configuración de
            anuncios de Google o las opciones de cookies de tu navegador.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">4. Derechos del Usuario</h2>
          <p>
            Puedes solicitar acceso, rectificación o eliminación de cualquier consulta enviada por
            correo o chat escribiendo a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-black text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
