export const SITE_DOMAIN = "MiDardo.com";
export const SITE_NAME = "Mi Dardo";
export const SITE_URL = "https://midardo.com";
export const SITE_TAGLINE =
  "Guía Especializada de Dardos, Marcador Digital 301/501/Cricket y Recomendador en Amazon";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const LAUNCH_DATE_ISO = "2026-12-27";
export const ITEMS_PER_HUB_PAGE = 24;

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Perú",
  email: "info@charlielingan.com",
  officialUrl: "https://charlielingan.com",
  domain: SITE_DOMAIN,
  url: SITE_URL,
};

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  badge: string;
  accent: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "dianas-sisal-profesionales",
    name: "Dianas de Sisal y Pelo Profesionales",
    shortName: "Dianas de Sisal",
    icon: "🎯",
    badge: "Winmau Blade 6 · Target Tor · Unicorn Eclipse · One80 Gladiator · Mission Samurai",
    accent: "#c8101a",
    description:
      "Análisis y comparativas de dianas profesionales de cerdas de sisal africano con alambre ultrafino sin grapas, guías de montaje a 1,73 m, rotación del anillo numérico y mantenimiento para punta de acero.",
    seoTitle: "Dianas de Sisal Profesionales para Punta de Acero (Comparativas y Guías)",
    seoDescription:
      "Compara Winmau Blade 6 Dual Core y Triple Core, Target Tor, Unicorn Eclipse Ultra, One80 Gladiator III+ y Mission Samurai con guías de instalación y cuidado en Amazon.",
  },
  {
    id: "dianas-electronicas-smart",
    name: "Dianas Electrónicas, Smartboards y Autoscoring",
    shortName: "Dianas Electrónicas",
    icon: "⚡",
    badge: "Gran Board 3s · Dartslive Home · Karella CB-90 · Viper 800 · Target Omni · Scolia",
    accent: "#0a2a9c",
    description:
      "Dianas electrónicas de punta blanda silenciosas para piso, modelos en armario de madera, smartboards Bluetooth para jugar online y sistemas de puntuación automática por cámaras para sisal.",
    seoTitle: "Dianas Electrónicas, Smartboards Bluetooth y Sistemas Autoscoring en Amazon",
    seoDescription:
      "Analizamos Gran Board 3s y Dash, Dartslive Home, Karella CB-90 y CB-50, Viper 800, Arachnid Cricket Pro, Target Omni y Scolia Home 2 con guías de insonorización.",
  },
  {
    id: "dardos-punta-acero",
    name: "Dardos Punta de Acero y Tungsteno Profesional",
    shortName: "Dardos Punta Acero",
    icon: "🔩",
    badge: "Target Luke Littler · Bolide · Winmau MvG · Red Dragon Javelin · Harrows Supergrip",
    accent: "#7a4a00",
    description:
      "Dardos Steel Tip de tungsteno del 80% al 97%, modelos oficiales de estrellas PDC, guías por peso (18g a 32g), geometrías de barril (recto, torpedo, bomba, festoneado) y niveles de grip.",
    seoTitle: "Dardos de Tungsteno Punta de Acero (Steel Tip): Análisis y Comparativas",
    seoDescription:
      "Compara Target Luke Littler Gen 1 y Bolide, Winmau MvG Exact, Red Dragon Javelin y Amberjack, Harrows Supergrip y Assassin y Unicorn Gary Anderson en Amazon.",
  },
  {
    id: "dardos-punta-plastico",
    name: "Dardos Punta de Plástico (Soft Tip)",
    shortName: "Dardos Soft Tip",
    icon: "🪶",
    badge: "Target Soft Tip · Harrows Supergrip · Viper Blitz 95% · Cuesoul · Red Dragon Pegasus",
    accent: "#b84a32",
    description:
      "Dardos ligeros de 16g a 20g diseñados para dianas electrónicas y máquinas recreativas, comparativas de tungsteno soft tip y guías de conversión 2BA a punta de acero sin perder equilibrio.",
    seoTitle: "Dardos de Punta de Plástico (Soft Tip) para Diana Electrónica",
    seoDescription:
      "Guía de compra de dardos soft tip de 16g a 20g en tungsteno y latón: Target, Harrows, Red Dragon, Viper y Cuesoul en Amazon España y USA/Latam.",
  },
  {
    id: "plumas-canas-puntas",
    name: "Plumas, Cañas, Integrados y Puntas",
    shortName: "Plumas y Cañas",
    icon: "🪽",
    badge: "Target K-Flex · Condor Axe · Cuesoul ROST · L-Style · Swiss Point · Lippoint 2BA",
    accent: "#8e4b26",
    description:
      "Sistemas integrados de pluma y caña a 90 grados, plumas moldeadas y de 100/150 micras, cañas de carbono y nylon, puntas intercambiables Swiss Point y puntas blandas 2BA irrompibles.",
    seoTitle: "Plumas Integradas, Cañas y Puntas de Dardos (K-Flex, Condor Axe, Swiss Point)",
    seoDescription:
      "Compara Target K-Flex, Condor Axe, Cuesoul ROST, Winmau Fusion, L-Style Champagne, cañas Harrows Supergrip Carbon y puntas Swiss Point y Lippoint 2BA.",
  },
  {
    id: "iluminacion-soportes-accesorios",
    name: "Iluminación LED, Surrounds, Soportes y Oche",
    shortName: "Iluminación y Soportes",
    icon: "💡",
    badge: "Target Corona Vision · Winmau Plasma · Mission Torus 270 · Xtreme Stand 2 · Laser Oche",
    accent: "#0b5d3b",
    description:
      "Aros de luz LED 360° sin sombras, anillos protectores de pared EVA (surrounds), trípodes portátiles sin taladrar, armarios, alfombras de lanzamiento Oche, láseres y estuches rígidos.",
    seoTitle: "Iluminación LED para Dianas, Surrounds, Soportes Trípode y Alfombras Oche",
    seoDescription:
      "Analizamos Target Corona Vision, Winmau Plasma, Mission Torus 270, Winmau Xtreme Stand 2, Viper Defender III, Laser Oche y estuches Target Takoma XL.",
  },
  {
    id: "reglas-juegos-competicion",
    name: "Reglas Oficiales, 501, Cricket y Competición",
    shortName: "Reglas y Juegos",
    icon: "🏆",
    badge: "501 Double Out · 301 · Cricket · Cut-Throat · Normativa PDC/WDF · Marcadores",
    accent: "#100d0c",
    description:
      "Reglamento oficial de 501, 301, Cricket y más de 20 modalidades de bar y torneo, medidas reglamentarias WDF/PDC, formatos del Mundial de Ally Pally y comparativas de marcadores y pizarras.",
    seoTitle: "Reglas de los Dardos (501, 301, Cricket), Juegos y Marcadores Oficiales",
    seoDescription:
      "Aprende todas las reglas oficiales de los dardos en español: 501 Double Out, 301, Cricket estándar y Cut-Throat, Shanghai, Killer, normativa PDC y marcadores electrónicos.",
  },
  {
    id: "tecnica-cierres-entrenamiento",
    name: "Técnica, Tablas de Cierres y Entrenamiento",
    shortName: "Técnica y Cierres",
    icon: "📐",
    badge: "Checkouts 170 · Números Bogey · Grip y Postura · Rutinas · Fenómeno Luke Littler",
    accent: "#6b4532",
    description:
      "Biomecánica de lanzamiento, postura en el oche, ojo dominante, rutas matemáticas de cierres (checkouts), rutinas para subir tu media de 3 dardos, superación de dartitis y análisis de pros PDC.",
    seoTitle: "Técnica de Lanzamiento, Tabla de Cierres (Checkouts) y Entrenamiento de Dardos",
    seoDescription:
      "Mejora tu precisión y media en 501 con tablas de checkouts del 170 al 41, corrección de fallos de tiro, rutinas diarias, estilo de Luke Littler y accesorios de práctica.",
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
