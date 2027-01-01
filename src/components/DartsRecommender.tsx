"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatAmazonFetchedAt,
  pickBestLiveItem,
  type AmazonLiveItem,
} from "@/lib/amazon-creators-client";

type BoardType = "sisal" | "electronica-piso" | "smart-online";
type Experience = "principiante" | "intermedio" | "competitivo";
type MaterialPref = "tungsteno-90" | "tungsteno-80" | "laton";
type WeightPref = "16-18g" | "20-22g" | "23-24g" | "25-32g";
type BudgetPref = "economico" | "calidad-precio" | "pro";

interface DartGearItem {
  id: string;
  name: string;
  brand: string;
  categoryLabel: string;
  boardTypes: BoardType[];
  levels: Experience[];
  materials: MaterialPref[];
  weights: WeightPref[];
  budget: BudgetPref;
  priceRange: string;
  specs: string[];
  whyItFits: string;
  reviewSlug: string;
  queryES: string;
  queryUS: string;
}

const CATALOG: DartGearItem[] = [
  {
    id: "red-dragon-javelin",
    name: "Red Dragon Javelin 85% Tungsteno (22g / 24g)",
    brand: "Red Dragon",
    categoryLabel: "Dardos Acero · Calidad-Precio",
    boardTypes: ["sisal"],
    levels: ["principiante", "intermedio"],
    materials: ["tungsteno-80", "tungsteno-90"],
    weights: ["20-22g", "23-24g"],
    budget: "economico",
    priceRange: "26 € – 36 €",
    specs: ["85% Tungsteno", "Barril recto 54 mm", "Anillado profundo", "Incluye plumas y cañas"],
    whyItFits: "El salto perfecto desde latón: agarre agresivo y perfil delgado a precio imbatible en Amazon.",
    reviewSlug: "red-dragon-javelin-dardos-tungsteno-analisis",
    queryES: "Red Dragon Javelin dardos tungsteno 22g 24g",
    queryUS: "Red Dragon Javelin tungsten steel tip darts",
  },
  {
    id: "target-luke-littler-gen1",
    name: "Target Luke Littler Gen 1 90% Swiss Point",
    brand: "Target Darts",
    categoryLabel: "Dardos Acero · Edición Pro PDC",
    boardTypes: ["sisal"],
    levels: ["intermedio", "competitivo"],
    materials: ["tungsteno-90"],
    weights: ["20-22g", "23-24g"],
    budget: "pro",
    priceRange: "95 € – 120 €",
    specs: ["90% Tungsteno", "Pixel Grip dual", "Puntas Swiss Point", "Barril recto equilibrado"],
    whyItFits: "Máxima retención táctil y cambio de puntas de acero en 15 segundos con la llave Swiss Point.",
    reviewSlug: "target-luke-littler-gen-1-dardos-analisis",
    queryES: "Target Luke Littler Gen 1 dardos tungsteno",
    queryUS: "Target Luke Littler Gen 1 90 tungsten darts",
  },
  {
    id: "target-luke-littler-loadout",
    name: "Target Luke Littler Loadout 90% Swiss Point",
    brand: "Target Darts",
    categoryLabel: "Dardos Acero · Calidad-Precio Pro",
    boardTypes: ["sisal"],
    levels: ["principiante", "intermedio", "competitivo"],
    materials: ["tungsteno-90"],
    weights: ["20-22g", "23-24g"],
    budget: "calidad-precio",
    priceRange: "55 € – 72 €",
    specs: ["90% Tungsteno", "Anillado radial limpio", "Puntas Swiss Point 26 mm", "Cañas Pro Grip"],
    whyItFits: "Geometría y sistema Swiss Point del campeón mundial a mitad de precio que la edición Gen 1.",
    reviewSlug: "target-luke-littler-loadout-dardos-analisis",
    queryES: "Target Luke Littler Loadout dardos 90 tungsteno",
    queryUS: "Target Luke Littler Loadout 90 tungsten darts",
  },
  {
    id: "winmau-mvg-exact",
    name: "Winmau Michael van Gerwen MvG Exact 90%",
    brand: "Winmau",
    categoryLabel: "Dardos Acero · Competición",
    boardTypes: ["sisal"],
    levels: ["intermedio", "competitivo"],
    materials: ["tungsteno-90"],
    weights: ["20-22g", "23-24g"],
    budget: "calidad-precio",
    priceRange: "75 € – 92 €",
    specs: ["90% Tungsteno", "Acabado arenado mate", "Agarre medio-alto", "Match Weighed 0.05g"],
    whyItFits: "Barril recto ultra limpio con suelta rápida para jugadores que buscan consistencia en el Triple 20.",
    reviewSlug: "winmau-mvg-exact-dardos-analisis",
    queryES: "Winmau MvG Exact 90 tungsteno dardos",
    queryUS: "Winmau Michael van Gerwen MvG Exact darts",
  },
  {
    id: "harrows-supergrip-90",
    name: "Harrows Supergrip 90% Tungsteno (22g / 24g / 26g)",
    brand: "Harrows",
    categoryLabel: "Dardos Acero · Agarre Firme",
    boardTypes: ["sisal"],
    levels: ["intermedio", "competitivo"],
    materials: ["tungsteno-90"],
    weights: ["20-22g", "23-24g", "25-32g"],
    budget: "calidad-precio",
    priceRange: "48 € – 64 €",
    specs: ["90% Tungsteno", "Anillado profundo continuo", "Cañas Supergrip Carbon", "Match Weighed"],
    whyItFits: "Uno de los barriles más fiables de Harrows si prefieres agarre marcado en toda la longitud.",
    reviewSlug: "harrows-supergrip-90-dardos-analisis",
    queryES: "Harrows Supergrip 90 tungsteno dardos",
    queryUS: "Harrows Supergrip 90 tungsten steel tip darts",
  },
  {
    id: "harrows-assassin-80",
    name: "Harrows Assassin 80% Tungsteno (18g a 28g)",
    brand: "Harrows",
    categoryLabel: "Dardos Acero · Clásico Iniciación",
    boardTypes: ["sisal"],
    levels: ["principiante", "intermedio"],
    materials: ["tungsteno-80"],
    weights: ["20-22g", "23-24g", "25-32g"],
    budget: "economico",
    priceRange: "30 € – 42 €",
    specs: ["80% Tungsteno", "Amplia gama de pesos", "Anillado clásico", "Cañas Alamo"],
    whyItFits: "Referente histórico para empezar con tungsteno real sin superar el presupuesto inicial.",
    reviewSlug: "harrows-assassin-80-dardos-analisis",
    queryES: "Harrows Assassin 80 tungsteno dardos",
    queryUS: "Harrows Assassin 80 tungsten steel tip darts",
  },
  {
    id: "red-dragon-amberjack-18",
    name: "Red Dragon Amberjack 18 (90% Tungsteno)",
    brand: "Red Dragon",
    categoryLabel: "Dardos Acero · Equilibrado",
    boardTypes: ["sisal"],
    levels: ["principiante", "intermedio"],
    materials: ["tungsteno-90", "tungsteno-80"],
    weights: ["20-22g", "23-24g", "25-32g"],
    budget: "economico",
    priceRange: "34 € – 46 €",
    specs: ["90% Tungsteno", "Franjas negras y naranjas", "Barril recto versátil", "Cañas VRX"],
    whyItFits: "Perfil fino del 90% de tungsteno a precio de gama de entrada con estética inconfundible.",
    reviewSlug: "red-dragon-amberjack-18-dardos-analisis",
    queryES: "Red Dragon Amberjack 18 dardos tungsteno",
    queryUS: "Red Dragon Amberjack 90 tungsten darts",
  },
  {
    id: "harrows-ryan-searle-32g",
    name: "Harrows Ryan Searle Heavy Metal 90% (32g)",
    brand: "Harrows",
    categoryLabel: "Dardos Pesados · 26g–32g",
    boardTypes: ["sisal"],
    levels: ["intermedio", "competitivo"],
    materials: ["tungsteno-90"],
    weights: ["25-32g"],
    budget: "calidad-precio",
    priceRange: "62 € – 78 €",
    specs: ["90% Tungsteno", "Peso pesado 32g", "Estabilidad en tiro lento", "Recubrimiento rojo/negro"],
    whyItFits: "Si lanzas suave y buscas máxima inercia sin oscilaciones en el aire, el barril pesado marca la diferencia.",
    reviewSlug: "harrows-ryan-searle-heavy-metal-32g-analisis",
    queryES: "Harrows Ryan Searle 32g dardos tungsteno",
    queryUS: "Harrows Ryan Searle 32g tungsten darts",
  },
  {
    id: "red-dragon-razor-edge",
    name: "Red Dragon Razor Edge Original 85% (20g a 30g)",
    brand: "Red Dragon",
    categoryLabel: "Dardos Acero · Agarre Extremo",
    boardTypes: ["sisal"],
    levels: ["principiante", "intermedio", "competitivo"],
    materials: ["tungsteno-80", "tungsteno-90"],
    weights: ["20-22g", "23-24g", "25-32g"],
    budget: "economico",
    priceRange: "32 € – 45 €",
    specs: ["85% Tungsteno", "Corte Razor agresivo", "Cañas Nitrotech", "Ideal para dedos secos"],
    whyItFits: "Su fresado tipo tiburón elimina cualquier deslizamiento en el punto de suelta.",
    reviewSlug: "red-dragon-razor-edge-original-dardos-analisis",
    queryES: "Red Dragon Razor Edge Original dardos",
    queryUS: "Red Dragon Razor Edge Original tungsten darts",
  },
  {
    id: "target-bolide-01",
    name: "Target Bolide 01 / Void 90% Swiss Point",
    brand: "Target Darts",
    categoryLabel: "Dardos Acero · Versatilidad Pro",
    boardTypes: ["sisal"],
    levels: ["intermedio", "competitivo"],
    materials: ["tungsteno-90"],
    weights: ["20-22g", "23-24g", "25-32g"],
    budget: "calidad-precio",
    priceRange: "52 € – 68 €",
    specs: ["90% Tungsteno", "Tecnología Swiss Point", "Acabado chorro de arena", "5 formas de barril"],
    whyItFits: "La gama con mejor relación calidad-precio de Target para entrar en el ecosistema Swiss Point.",
    reviewSlug: "target-bolide-swiss-point-dardos-analisis",
    queryES: "Target Bolide Swiss Point dardos 90 tungsteno",
    queryUS: "Target Bolide Swiss Point 90 tungsten darts",
  },
  {
    id: "winmau-blade-6-triple-core",
    name: "Diana Winmau Blade 6 Triple Core Carbon",
    brand: "Winmau",
    categoryLabel: "Diana Profesional · Oficial PDC",
    boardTypes: ["sisal"],
    levels: ["intermedio", "competitivo"],
    materials: ["tungsteno-90", "tungsteno-80"],
    weights: ["20-22g", "23-24g", "25-32g"],
    budget: "pro",
    priceRange: "95 € – 125 €",
    specs: ["Triple densidad de sisal", "Base reforzada con carbono", "Alambre 60° sin grapas", "Anclaje Rota-Lock"],
    whyItFits: "La diana de torneo de mayor autorreparación y menor índice de rebotes disponible en Amazon.",
    reviewSlug: "winmau-blade-6-triple-core-analisis",
    queryES: "Winmau Blade 6 Triple Core diana profesional",
    queryUS: "Winmau Blade 6 Triple Core Carbon dartboard",
  },
  {
    id: "winmau-blade-6-dual-core",
    name: "Diana Winmau Blade 6 Dual Core",
    brand: "Winmau",
    categoryLabel: "Diana Sisal · Mejor Calidad-Precio",
    boardTypes: ["sisal"],
    levels: ["principiante", "intermedio", "competitivo"],
    materials: ["tungsteno-80", "tungsteno-90", "laton"],
    weights: ["20-22g", "23-24g", "25-32g"],
    budget: "calidad-precio",
    priceRange: "75 € – 92 €",
    specs: ["Doble núcleo de sisal", "Alambre ultrafino 60°", "Sin grapas", "Nivelación Rota-Lock"],
    whyItFits: "El punto dulce de compra para casa: rendimiento profesional duradero sin pagar el sobreprecio de competición TV.",
    reviewSlug: "winmau-blade-6-dual-core-analisis",
    queryES: "Winmau Blade 6 Dual Core diana sisal",
    queryUS: "Winmau Blade 6 Dual Core bristle dartboard",
  },
  {
    id: "target-tor-board",
    name: "Diana Target Tor WDF Approved",
    brand: "Target Darts",
    categoryLabel: "Diana Sisal · Máxima Visibilidad",
    boardTypes: ["sisal"],
    levels: ["intermedio", "competitivo"],
    materials: ["tungsteno-90", "tungsteno-80"],
    weights: ["20-22g", "23-24g", "25-32g"],
    budget: "calidad-precio",
    priceRange: "75 € – 95 €",
    specs: ["Sisal de Madagascar", "Anillo rotatorio 36XTEN", "Homologada WDF", "Colores de alto contraste"],
    whyItFits: "Gran alternativa a Winmau con anillo numérico limpio que gira en 10 posiciones para alargar la vida útil.",
    reviewSlug: "target-tor-diana-analisis",
    queryES: "Target Tor diana dardos sisal",
    queryUS: "Target Tor bristle dartboard",
  },
  {
    id: "winmau-fox-brass",
    name: "Winmau MvG / Navigators Latón (Pack Iniciación Acero)",
    brand: "Winmau",
    categoryLabel: "Dardos Latón · Iniciación e Invitados",
    boardTypes: ["sisal"],
    levels: ["principiante"],
    materials: ["laton"],
    weights: ["20-22g", "23-24g"],
    budget: "economico",
    priceRange: "15 € – 24 €",
    specs: ["Barril de latón (Brass)", "Cañas nylon Prism", "Estuche básico incluido", "Ideal para invitados"],
    whyItFits: "Económicos y resistentes para empezar a practicar la mecánica o tener juegos extra en casa.",
    reviewSlug: "mejores-dardos-laton-economicos-principiantes",
    queryES: "Winmau dardos laton punta acero principiantes",
    queryUS: "Winmau brass steel tip darts starter set",
  },
  {
    id: "target-luke-littler-soft",
    name: "Target Luke Littler Soft Tip 90% (19g)",
    brand: "Target Darts",
    categoryLabel: "Dardos Soft Tip · Pro Electrónica",
    boardTypes: ["electronica-piso", "smart-online"],
    levels: ["intermedio", "competitivo"],
    materials: ["tungsteno-90"],
    weights: ["16-18g", "20-22g"],
    budget: "pro",
    priceRange: "90 € – 115 €",
    specs: ["90% Tungsteno", "19g completo", "Pixel Grip", "Rosca 2BA universal"],
    whyItFits: "Agrupación de torneo en máquinas de 2 agujeros y smartboards sin exceder el peso máximo seguro.",
    reviewSlug: "target-luke-littler-soft-tip-dardos-analisis",
    queryES: "Target Luke Littler Soft Tip dardos punta plastico",
    queryUS: "Target Luke Littler soft tip 90 tungsten darts",
  },
  {
    id: "harrows-supergrip-soft",
    name: "Harrows Supergrip Soft Tip 90% (18g)",
    brand: "Harrows",
    categoryLabel: "Dardos Soft Tip · Calidad-Precio",
    boardTypes: ["electronica-piso", "smart-online"],
    levels: ["principiante", "intermedio", "competitivo"],
    materials: ["tungsteno-90"],
    weights: ["16-18g"],
    budget: "calidad-precio",
    priceRange: "46 € – 62 €",
    specs: ["90% Tungsteno", "Peso estándar 18g", "Anillado profundo", "Puntas 2BA"],
    whyItFits: "El peso exacto de 18 gramos protege los segmentos de tu diana electrónica con tacto profesional.",
    reviewSlug: "harrows-supergrip-soft-tip-dardos-analisis",
    queryES: "Harrows Supergrip Soft Tip 18g dardos",
    queryUS: "Harrows Supergrip soft tip 18g tungsten darts",
  },
  {
    id: "red-dragon-pegasus-soft",
    name: "Red Dragon Pegasus Soft Tip 80% (18g / 20g)",
    brand: "Red Dragon",
    categoryLabel: "Dardos Soft Tip · Económico Tungsteno",
    boardTypes: ["electronica-piso", "smart-online"],
    levels: ["principiante", "intermedio"],
    materials: ["tungsteno-80"],
    weights: ["16-18g", "20-22g"],
    budget: "economico",
    priceRange: "26 € – 38 €",
    specs: ["80% Tungsteno", "18g o 20g", "Incluye plumas y cañas extra", "Funda incluida"],
    whyItFits: "Excelente primera compra en tungsteno para diana electrónica sin disparar el presupuesto.",
    reviewSlug: "red-dragon-pegasus-soft-tip-dardos-analisis",
    queryES: "Red Dragon Pegasus Soft Tip dardos 18g",
    queryUS: "Red Dragon Pegasus soft tip tungsten darts",
  },
  {
    id: "viper-blitz-95-soft",
    name: "Viper Blitz 95% Tungsteno Soft Tip (18g)",
    brand: "Viper",
    categoryLabel: "Dardos Soft Tip · Perfil Ultrafino",
    boardTypes: ["electronica-piso", "smart-online"],
    levels: ["intermedio", "competitivo"],
    materials: ["tungsteno-90"],
    weights: ["16-18g"],
    budget: "calidad-precio",
    priceRange: "58 € – 78 €",
    specs: ["95% Tungsteno", "Barril ultra delgado", "Cañas aluminio con bloqueo", "Puntas Tufflex"],
    whyItFits: "El 95% de tungsteno permite meter tres dardos con holgura incluso en triples finos de 2 agujeros.",
    reviewSlug: "viper-blitz-95-soft-tip-dardos-analisis",
    queryES: "Viper Blitz 95 tungsten soft tip dardos",
    queryUS: "Viper Blitz 95 tungsten soft tip darts",
  },
  {
    id: "cuesoul-touchpoint-soft",
    name: "Cuesoul Soft Tip Kit con Plumas Integradas ROST",
    brand: "Cuesoul",
    categoryLabel: "Dardos Soft Tip · Pack Completo",
    boardTypes: ["electronica-piso", "smart-online"],
    levels: ["principiante", "intermedio"],
    materials: ["tungsteno-80", "laton"],
    weights: ["16-18g"],
    budget: "economico",
    priceRange: "22 € – 44 €",
    specs: ["Plumas integradas ROST", "Estuche rígido incluido", "Puntas repuesto 2BA", "Cero plumas sueltas"],
    whyItFits: "Set listo para abrir y jugar en casa sin preocuparte de que las plumas salten al suelo.",
    reviewSlug: "cuesoul-touchpoint-soft-tip-dardos-analisis",
    queryES: "Cuesoul dardos punta plastico soft tip ROST",
    queryUS: "Cuesoul soft tip darts integrated flights ROST",
  },
  {
    id: "gran-board-3s",
    name: "Gran Board 3s Bluetooth LED (Smartboard Online)",
    brand: "Gran Board",
    categoryLabel: "Smartboard · Juego Online Mundial",
    boardTypes: ["smart-online", "electronica-piso"],
    levels: ["principiante", "intermedio", "competitivo"],
    materials: ["tungsteno-90", "tungsteno-80", "laton"],
    weights: ["16-18g"],
    budget: "pro",
    priceRange: "250 € – 310 €",
    specs: ["Bluetooth App iOS/Android/TV", "Espuma acústica silenciosa", "Aro LED interactivo", "Online mundial"],
    whyItFits: "La referencia mundial para competir online desde el salón con cámara, estadísticas y mínimo ruido.",
    reviewSlug: "gran-board-3s-diana-bluetooth-analisis",
    queryES: "Gran Board 3s diana electronica bluetooth",
    queryUS: "Gran Board 3s Bluetooth electronic dartboard",
  },
  {
    id: "gran-board-dash",
    name: "Gran Board Dash Bluetooth (Smartboard Económica)",
    brand: "Gran Board",
    categoryLabel: "Smartboard · Entrada Online",
    boardTypes: ["smart-online", "electronica-piso"],
    levels: ["principiante", "intermedio"],
    materials: ["tungsteno-80", "laton"],
    weights: ["16-18g"],
    budget: "calidad-precio",
    priceRange: "110 € – 145 €",
    specs: ["App Gran Board completa", "Online gratis", "Pilas AA sin cables", "Peso ligero"],
    whyItFits: "Todo el ecosistema online de Gran Board por menos de la mitad del precio del modelo 3s.",
    reviewSlug: "gran-board-dash-diana-bluetooth-analisis",
    queryES: "Gran Board Dash diana electronica bluetooth",
    queryUS: "Gran Board Dash Bluetooth electronic dartboard",
  },
  {
    id: "karella-cb-90",
    name: "Karella CB-90 Diana Electrónica en Armario (2 Agujeros)",
    brand: "Karella",
    categoryLabel: "Diana Electrónica · Torneo en Casa",
    boardTypes: ["electronica-piso"],
    levels: ["principiante", "intermedio", "competitivo"],
    materials: ["tungsteno-90", "tungsteno-80", "laton"],
    weights: ["16-18g"],
    budget: "pro",
    priceRange: "160 € – 210 €",
    specs: ["Segmentos torneo 2 agujeros", "Cabina con puertas", "38 juegos / 211 variantes", "Volumen regulable"],
    whyItFits: "Sensación real de máquina recreativa con medidas reglamentarias y armario elegante para el salón.",
    reviewSlug: "karella-cb-90-diana-electronica-armario",
    queryES: "Karella CB-90 diana electronica profesional",
    queryUS: "Karella CB-90 electronic dartboard cabinet",
  },
  {
    id: "viper-777",
    name: "Viper 777 Electronic Dartboard (15.5 Pulgadas)",
    brand: "Viper",
    categoryLabel: "Diana Electrónica · Calidad-Precio",
    boardTypes: ["electronica-piso"],
    levels: ["principiante", "intermedio"],
    materials: ["tungsteno-80", "laton"],
    weights: ["16-18g"],
    budget: "economico",
    priceRange: "55 € – 79 €",
    specs: ["Tamaño oficial 15.5\"", "43 juegos / 320 opciones", "Hasta 8 jugadores", "Pilas o adaptador"],
    whyItFits: "Fiable, duradera y con segmentos de resina térmica que reducen los rebotes en partidas familiares.",
    reviewSlug: "viper-777-diana-electronica-analisis",
    queryES: "Viper 777 diana electronica dardos",
    queryUS: "Viper 777 electronic soft tip dartboard",
  },
  {
    id: "target-kflex-pack",
    name: "Target K-Flex Sistema Integrado Pluma + Caña (Pack 3)",
    brand: "Target Darts",
    categoryLabel: "Mejora Imprescindible · 90° Fijos",
    boardTypes: ["sisal", "electronica-piso", "smart-online"],
    levels: ["principiante", "intermedio", "competitivo"],
    materials: ["tungsteno-90", "tungsteno-80", "laton"],
    weights: ["16-18g", "20-22g", "23-24g", "25-32g"],
    budget: "economico",
    priceRange: "10 € – 15 €",
    specs: ["Ángulo exacto 90°", "Caña ligeramente flexible", "Adiós efecto Robin Hood", "Rosca universal 2BA"],
    whyItFits: "La mejora más barata y efectiva para estabilizar el vuelo de cualquier dardo de acero o plástico.",
    reviewSlug: "target-k-flex-plumas-integradas-analisis",
    queryES: "Target K-Flex plumas integradas dardos",
    queryUS: "Target K-Flex integrated dart flights shafts",
  },
];

export default function DartsRecommender({
  publishedSlugs,
  standalone = false,
}: {
  publishedSlugs: string[];
  standalone?: boolean;
}) {
  const [boardType, setBoardType] = useState<BoardType>("sisal");
  const [experience, setExperience] = useState<Experience>("intermedio");
  const [material, setMaterial] = useState<MaterialPref>("tungsteno-90");
  const [weight, setWeight] = useState<WeightPref>("23-24g");
  const [budget, setBudget] = useState<BudgetPref>("calidad-precio");
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [liveMap, setLiveMap] = useState<Record<string, AmazonLiveItem | null>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("midardo-region-change", onChange);
    return () => window.removeEventListener("midardo-region-change", onChange);
  }, []);

  const pubSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

  const handleBoardChange = (nextBoard: BoardType) => {
    setBoardType(nextBoard);
    if ((nextBoard === "electronica-piso" || nextBoard === "smart-online") && weight !== "16-18g") {
      setWeight("16-18g");
    } else if (nextBoard === "sisal" && weight === "16-18g") {
      setWeight("23-24g");
    }
  };

  const results = useMemo(() => {
    const scored = CATALOG.map((item) => {
      let score = 0;
      if (item.boardTypes.includes(boardType)) score += 45;
      if (item.levels.includes(experience)) score += 18;
      if (item.materials.includes(material)) score += 18;
      if (item.weights.includes(weight)) score += 12;
      if (item.budget === budget) score += 14;
      return { item, score };
    });
    return scored.sort((a, b) => b.score - a.score).slice(0, 3);
  }, [boardType, experience, material, weight, budget]);

  const resultQueriesSig = useMemo(
    () => results.map((r) => r.item.queryES).join("::"),
    [results]
  );

  useEffect(() => {
    if (region !== "ES") return;
    let cancelled = false;
    fetchAmazonBundle({
      searchQueries: results.map((r) => r.item.queryES),
    }).then((bundle) => {
      if (cancelled) return;
      const next: Record<string, AmazonLiveItem | null> = {};
      for (const { item } of results) {
        next[item.id] = pickBestLiveItem(bundle.searches[item.queryES]);
      }
      setLiveMap((prev) => ({ ...prev, ...next }));
    });
    return () => {
      cancelled = true;
    };
  }, [region, resultQueriesSig, results]);

  const diagnosticNote = useMemo(() => {
    if (boardType === "sisal") {
      return weight === "25-32g"
        ? "Perfil de acero pesado (25–32g): ideal para un lanzamiento pausado y trayectoria tensa en diana de sisal sin grapas."
        : "Perfil de acero clásico: un barril recto de 22g–24g con 85%–90% de tungsteno ofrece la mejor agrupación en el Triple 20.";
    }
    if (boardType === "smart-online") {
      return "Perfil Smartboard Online: mantén el peso total de tus dardos soft tip en 18g (máximo 20g) para cuidar la matriz Bluetooth.";
    }
    return "Perfil Diana Electrónica en Piso: prioriza puntas blandas 2BA flexibles, barriles de 18g y carcasa con absorción acústica.";
  }, [boardType, weight]);

  return (
    <section
      id="recomendador"
      className={`scroll-mt-24 ${standalone ? "py-10 sm:py-14" : "bg-[#ece0d8] py-16 sm:py-24"}`}
    >
      <div className="wrap">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#ece0d8]">
            Recomendador Inteligente · 5 Variables Técnicas
          </span>
          <h2 className="mt-3 text-4xl font-black tracking-[-0.05em] leading-[0.92] text-[#100d0c] sm:text-6xl">
            Encuentra tus Dardos Ideales.
          </h2>
          <p className="mt-3 text-base text-[#3b332f]">
            Selecciona tu tipo de diana, experiencia, material, peso y presupuesto para recibir al instante la combinación exacta de modelos reales verificados en Amazon España y USA/Latam.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Controls */}
          <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/12 bg-white p-6 sm:p-7 lg:col-span-5">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[#7a4a00]">
                1. Tipo de Diana / Entorno
              </p>
              <div className="mt-2 grid gap-2">
                {(
                  [
                    ["sisal", "🎯 Diana de Sisal (Punta de Acero)"],
                    ["electronica-piso", "🏠 Diana Electrónica (Punta Plástico / Piso)"],
                    ["smart-online", "📡 Smartboard Bluetooth Online (Gran Board)"],
                  ] as [BoardType, string][]
                ).map(([v, lbl]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => handleBoardChange(v)}
                    className={`cursor-pointer rounded-2xl border px-4 py-2.5 text-left text-xs font-black transition-all ${
                      boardType === v
                        ? "border-[#c8101a] bg-[#c8101a] text-white"
                        : "border-[#100d0c]/15 bg-[#f6efe9] text-[#100d0c] hover:border-[#c8101a]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[#7a4a00]">
                2. Nivel de Experiencia
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    ["principiante", "Principiante"],
                    ["intermedio", "Intermedio"],
                    ["competitivo", "Competitivo"],
                  ] as [Experience, string][]
                ).map(([v, lbl]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setExperience(v)}
                    className={`cursor-pointer rounded-xl border py-2 text-xs font-black transition-all ${
                      experience === v
                        ? "border-[#100d0c] bg-[#100d0c] text-white"
                        : "border-[#100d0c]/15 bg-[#f6efe9] text-[#100d0c] hover:border-[#c8101a]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[#7a4a00]">
                3. Material del Barril
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    ["tungsteno-90", "Tungsteno 90%+"],
                    ["tungsteno-80", "Tungsteno 80-85%"],
                    ["laton", "Latón (Brass)"],
                  ] as [MaterialPref, string][]
                ).map(([v, lbl]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setMaterial(v)}
                    className={`cursor-pointer rounded-xl border py-2 px-2 text-xs font-black transition-all ${
                      material === v
                        ? "border-[#100d0c] bg-[#100d0c] text-white"
                        : "border-[#100d0c]/15 bg-[#f6efe9] text-[#100d0c] hover:border-[#c8101a]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[#7a4a00]">
                4. Rango de Peso Preferido
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  [
                    ["16-18g", "16–18g Soft"],
                    ["20-22g", "20–22g Ágil"],
                    ["23-24g", "23–24g Pro"],
                    ["25-32g", "25–32g Pesado"],
                  ] as [WeightPref, string][]
                ).map(([v, lbl]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setWeight(v)}
                    className={`cursor-pointer rounded-xl border py-2 text-xs font-black transition-all ${
                      weight === v
                        ? "border-[#0a2a9c] bg-[#0a2a9c] text-white"
                        : "border-[#100d0c]/15 bg-[#f6efe9] text-[#100d0c] hover:border-[#c8101a]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[#7a4a00]">
                5. Presupuesto Objetivo
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    ["economico", "< 45 €/$"],
                    ["calidad-precio", "45–95 €/$"],
                    ["pro", "95+ €/$ Pro"],
                  ] as [BudgetPref, string][]
                ).map(([v, lbl]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setBudget(v)}
                    className={`cursor-pointer rounded-xl border py-2 text-xs font-black transition-all ${
                      budget === v
                        ? "border-[#100d0c] bg-[#100d0c] text-white"
                        : "border-[#100d0c]/15 bg-[#f6efe9] text-[#100d0c] hover:border-[#c8101a]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#f6efe9] p-4 text-xs leading-relaxed text-[#3b332f]">
              <strong className="text-[#c8101a]">Diagnóstico técnico:</strong> {diagnosticNote}
            </div>
          </div>

          {/* Recommendations */}
          <div className="space-y-4 lg:col-span-7">
            {results.map(({ item, score }, idx) => {
              const matchPct = Math.min(99, Math.max(76, Math.round((score / 107) * 100)));
              const hasReview = pubSet.has(item.reviewSlug);
              const live = region === "ES" ? liveMap[item.id] || null : null;
              const showLivePrice = Boolean(region === "ES" && live?.price_display);
              const thumb = region === "ES" ? live?.image_medium_url || live?.image_large_url : null;
              const fetchedLabel = showLivePrice ? formatAmazonFetchedAt(live?.fetched_at) : null;

              return (
                <article
                  key={item.id}
                  className="md-card rounded-[2rem] border border-[#100d0c]/12 bg-white p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#100d0c] px-2.5 py-0.5 text-[11px] font-black text-[#ece0d8]">
                          #{idx + 1} · {matchPct}% encaje
                        </span>
                        <span className="rounded-full bg-[#ece0d8] px-2.5 py-0.5 text-[11px] font-black text-[#100d0c]">
                          {item.categoryLabel}
                        </span>
                        {showLivePrice && live?.in_stock && !live?.is_out_of_stock && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800">
                            ✓ En stock
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 text-2xl font-black tracking-[-0.03em] text-[#100d0c]">
                        {item.name}
                      </h3>
                      {showLivePrice && live?.price_display && (
                        <div className="mt-2 flex flex-wrap items-baseline gap-2">
                          <span className="text-xl font-black text-[#100d0c]">
                            {live.price_display}
                          </span>
                          {live.list_price_display &&
                            live.list_price_display !== live.price_display && (
                              <span className="text-xs text-[#5b504a] line-through">
                                {live.list_price_display}
                              </span>
                            )}
                          {typeof live.savings_percentage === "number" &&
                            live.savings_percentage > 0 && (
                              <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-black text-white">
                                -{live.savings_percentage}%
                              </span>
                            )}
                        </div>
                      )}
                    </div>
                    {thumb && (
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[#100d0c]/10 bg-white p-2">
                        <img
                          src={thumb}
                          alt={item.name}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    )}
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-[#3b332f]">{item.whyItFits}</p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.specs.map((sp) => (
                      <span
                        key={sp}
                        className="rounded-full border border-[#100d0c]/12 bg-[#f6efe9] px-3 py-1 text-xs font-semibold text-[#3b332f]"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <AmazonButton
                      queryES={item.queryES}
                      queryUS={item.queryUS}
                      asinES={live?.asin}
                      liveUrl={live?.detail_page_url}
                      regionOverride={region}
                      compact
                    />
                    {hasReview && (
                      <Link
                        href={`/${item.reviewSlug}/`}
                        className="text-xs font-black text-[#100d0c] underline decoration-[#c8101a] decoration-2 underline-offset-4 hover:text-[#c8101a]"
                      >
                        Leer análisis completo →
                      </Link>
                    )}
                  </div>
                  {showLivePrice && fetchedLabel && (
                    <p className="mt-2 text-[10px] text-[#5b504a]">
                      Precio Amazon.es actualizado el {fetchedLabel}. Sujeto a cambios.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
