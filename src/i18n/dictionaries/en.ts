const en = {
  metadata: {
    title: "Interactive Biblical Timeline | NAAS v2.1",
    description: "Explore biblical history with a high-impact cognitive architecture. 825 events from creation to Revelation prophecies.",
  },
  common: {
    home: "HOME",
    changeEra: "CHANGE ERA",
    scrollLeft: "Scroll left",
    scrollRight: "Scroll right",
    enterCalm: "Enter Calm Mode",
    exitCalm: "Exit Calm Mode",
  },
  home: {
    badge: "825 stories • From Adam to future fulfillment",
    titleLine1: "BIBLICAL",
    titleLine2: "HISTORY",
    titleLine3: "IN ORDER",
    description: "Choose an era and explore each event with its date and verse.",
    cta: "EXPLORE ERAS",
  },
  eras: {
    title: "BIBLICAL",
    titleAccent: "TIMELINE",
    periodsLabel: "Periods",
    descriptionFallback: "Explore the events of this era.",
  },
  timeline: {
    exploringHistory: "Exploring History",
    decorFallback: "HISTORY",
  },
  card: {
    referenceVerse: "Reference Verse",
    scriptures: "Scriptures",
    relatedEvents: "Related Events",
    untranslatedBadge: "ES",
    untranslatedTooltip: "Content in Spanish — translation in progress",
  },
  language: {
    label: "Language",
    spanish: "ES",
    english: "EN",
    switchToEnglish: "Switch to English",
    switchToSpanish: "Switch to Spanish",
    currentSpanish: "Español (current)",
    currentEnglish: "English (actual)",
  },
  erasMap: {
    "AGE of PATRIARCHS": "AGE of PATRIARCHS",
    "AGE of ISRAEL": "AGE of ISRAEL",
    "AGE of CHRIST": "AGE of CHRIST",
  } as Record<string, string>,
  erasDescription: {
    "AGE of PATRIARCHS": "From creation to the establishment of the promise with the patriarchs.",
    "AGE of ISRAEL": "The history of the Jewish nation, from the Exodus to the prophets.",
    "AGE of CHRIST": "The life of Jesus, the birth of the church and prophetic fulfillment.",
  } as Record<string, string>,
  categories: {
    "01 - FIRST GENERATION": "01 - FIRST GENERATION",
    "02 - NOAH & THE FLOOD": "02 - NOAH & THE FLOOD",
    "03 - THE PATRIARCHS": "03 - THE PATRIARCHS",
    "04 - ISRAEL IN EGYPT": "04 - ISRAEL IN EGYPT",
    "05 - THE JUDGES": "05 - THE JUDGES",
    "06 - UNITED KINGDOM": "06 - UNITED KINGDOM",
    "07 - DIVIDED KINGDOM": "07 - DIVIDED KINGDOM",
    "08 - THE EXILE": "08 - THE EXILE",
    "09 - LIFE OF CHRIST": "09 - LIFE OF CHRIST",
    "10 - EARLY CHURCH": "10 - EARLY CHURCH",
    "11 - MIDDLE AGES": "11 - MIDDLE AGES",
    "12 - REFORMATION": "12 - REFORMATION",
    "12 - THE REFORMATION": "12 - THE REFORMATION",
    "13 - REVELATION PROPHECIES": "13 - REVELATION PROPHECIES",
  } as Record<string, string>,
} as const;

export default en;
export type EnDictionary = typeof en;
