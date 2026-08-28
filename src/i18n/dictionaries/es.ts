const es = {
  metadata: {
    title: "Timeline Bíblico Interactivo | NAAS v2.1",
    description: "Explora la historia bíblica con una arquitectura cognitiva de alto impacto. 825 eventos desde la creación hasta las profecías de Apocalipsis.",
  },
  common: {
    home: "INICIO",
    changeEra: "CAMBIAR ERA",
    scrollLeft: "Desplazar a la izquierda",
    scrollRight: "Desplazar a la derecha",
    enterCalm: "Activar Modo Calma",
    exitCalm: "Salir del Modo Calma",
  },
  home: {
    badge: "825 historias • Desde Adán hasta el cumplimiento futuro",
    titleLine1: "LA HISTORIA",
    titleLine2: "BÍBLICA",
    titleLine3: "EN ORDEN",
    description: "Elige una era y recorre cada evento con su fecha y versículo.",
    cta: "EXPLORAR ERAS",
  },
  eras: {
    title: "LÍNEA DE TIEMPO",
    titleAccent: "BÍBLICA",
    periodsLabel: "Periodos",
    descriptionFallback: "Explora los eventos de esta era.",
  },
  timeline: {
    exploringHistory: "Explorando la Historia",
    decorFallback: "HISTORIA",
  },
  card: {
    referenceVerse: "Versículo de Referencia",
    scriptures: "Escrituras",
    relatedEvents: "Eventos Relacionados",
    untranslatedBadge: "EN",
    untranslatedTooltip: "Contenido aún en inglés — traducción en progreso",
  },
  language: {
    label: "Idioma",
    spanish: "ES",
    english: "EN",
    switchToEnglish: "Cambiar a inglés",
    switchToSpanish: "Cambiar a español",
    currentSpanish: "Español (actual)",
    currentEnglish: "English (current)",
  },
  // Domain translations
  erasMap: {
    "AGE of PATRIARCHS": "ERA DE LOS PATRIARCAS",
    "AGE of ISRAEL": "ERA DE ISRAEL",
    "AGE of CHRIST": "ERA DE CRISTO",
  } as Record<string, string>,
  erasDescription: {
    "AGE of PATRIARCHS": "Desde la creación hasta el establecimiento de la promesa con los patriarcas.",
    "AGE of ISRAEL": "La historia de la nación judía, desde el Éxodo hasta los profetas.",
    "AGE of CHRIST": "La vida de Jesús, el nacimiento de la iglesia y el cumplimiento profético.",
  } as Record<string, string>,
  categories: {
    "01 - FIRST GENERATION": "01 - PRIMERA GENERACIÓN",
    "02 - NOAH & THE FLOOD": "02 - NOÉ Y EL DILUVIO",
    "03 - THE PATRIARCHS": "03 - LOS PATRIARCAS",
    "04 - ISRAEL IN EGYPT": "04 - ISRAEL EN EGIPTO",
    "05 - THE JUDGES": "05 - LOS JUECES",
    "06 - UNITED KINGDOM": "06 - REINO UNIDO",
    "07 - DIVIDED KINGDOM": "07 - REINO DIVIDIDO",
    "08 - THE EXILE": "08 - EL EXILIO",
    "09 - LIFE OF CHRIST": "09 - VIDA DE CRISTO",
    "10 - EARLY CHURCH": "10 - IGLESIA PRIMITIVA",
    "11 - MIDDLE AGES": "11 - EDAD MEDIA",
    "12 - REFORMATION": "12 - LA REFORMA",
    "12 - THE REFORMATION": "12 - LA REFORMA",
    "13 - REVELATION PROPHECIES": "13 - PROFECÍAS DE APOCALIPSIS",
  } as Record<string, string>,
} as const;

export default es;
export type EsDictionary = typeof es;
