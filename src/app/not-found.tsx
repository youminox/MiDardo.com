import Link from "next/link";

export default function NotFound() {
  return (
    <section className="py-24">
      <div className="wrap max-w-2xl text-center">
        <span className="inline-flex rounded-full bg-[#100d0c] px-4 py-1 text-xs font-black uppercase tracking-wider text-[#ece0d8]">
          Error 404 · Fuera de diana
        </span>
        <h1 className="mt-5 text-4xl font-black tracking-[-0.045em] text-[#100d0c] sm:text-6xl">
          Esta página no existe.
        </h1>
        <p className="mt-4 text-base text-[#3b332f]">
          Ese tiro se fue fuera del tablero. Vuelve al inicio, abre el marcador de 301/501/Cricket o encuentra tus dardos ideales en el recomendador.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn">
            Volver al inicio
          </Link>
          <Link
            href="/marcador/"
            className="inline-flex min-h-[56px] items-center rounded-full border-2 border-[#100d0c] px-7 text-base font-black text-[#100d0c] hover:bg-[#100d0c] hover:text-white transition-colors"
          >
            Marcador 501 / Cricket
          </Link>
        </div>
      </div>
    </section>
  );
}
