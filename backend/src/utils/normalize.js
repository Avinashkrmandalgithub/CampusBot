const WORD_MAPPINGS = {
  // Common abbreviations
  u: "you",
  ur: "your",
  pls: "please",
  plz: "please",
  wht: "what",
  hw: "how",
  abt: "about",
  info: "information",
  dept: "department",

  // University abbreviations
  clg: "college",
  uni: "university",
  univ: "university",
  bwu: "brainware university",
  sem: "semester",
  sems: "semesters",

  // Academic abbreviations
  reg: "registration",
  adm: "admission",
  lib: "library",
  lab: "laboratory",
  docs: "documents",
  cert: "certificate",

  // Hinglish
  kya: "what",
  kab: "when",
  kaha: "where",
  kahan: "where",
  kidhar: "where",
  kaise: "how",
  kese: "how",
  kyu: "why",
  kyun: "why",
  kitna: "amount",
  kitni: "amount",
  kisne: "who",
  banaya: "created",
  batao: "tell",
  btao: "tell",
  btaw: "tell",
  bataiye: "tell",
  mujhe: "me",
  mera: "my",
  meri: "my",

  // Academic Hinglish
  pariksha: "exam",
  pareeksha: "exam",
  pustakalaya: "library",
  shulk: "fee",
  chhutti: "holiday",
  chutti: "holiday",
  naukri: "job",
  dakhila: "admission",

  // Hindi
  परीक्षा: "exam",
  फीस: "fee",
  पुस्तकालय: "library",
  प्रवेश: "admission",
  छात्रवृत्ति: "scholarship",
  छुट्टी: "holiday",
  कब: "when",
  कहाँ: "where",
  कैसे: "how",
  क्या: "what",

  // Bengali
  পরীক্ষা: "exam",
  ভর্তি: "admission",
  লাইব্রেরি: "library",
  ছুটি: "holiday",
  ফি: "fee",
  কখন: "when",
  কোথায়: "where",
  কিভাবে: "how",

  // Ordinal numbers
  first: "1",
  second: "2",
  third: "3",
  fourth: "4",
  fifth: "5",
  sixth: "6",
  seventh: "7",
  eighth: "8",
};

// Phrase normalization
const PHRASE_MAPPINGS = [
  [/\btime\s+table\b/g, "timetable"],
  [/\bdate\s+sheet\b/g, "datesheet"],
  [/\bwi[\s-]?fi\b/g, "wifi"],

  // Course normalization
  [/\bb\s*\.?\s*tech\b/g, "btech"],
  [/\bm\s*\.?\s*tech\b/g, "mtech"],
  [/\bb\s*\.?\s*c\s*\.?\s*a\b/g, "bca"],
  [/\bm\s*\.?\s*c\s*\.?\s*a\b/g, "mca"],
  [/\bb\s*\.?\s*b\s*\.?\s*a\b/g, "bba"],
  [/\bm\s*\.?\s*b\s*\.?\s*a\b/g, "mba"],
  [/\bb\s*\.?\s*sc\b/g, "bsc"],
  [/\bm\s*\.?\s*sc\b/g, "msc"],
  [/\bb\s*\.?\s*com\b/g, "bcom"],

  // English contractions
  [/\bwhat's\b/g, "what is"],
  [/\bwhere's\b/g, "where is"],
  [/\bwhen's\b/g, "when is"],
  [/\bhow's\b/g, "how is"],
  [/\bi'm\b/g, "i am"],
  [/\bcan't\b/g, "cannot"],
  [/\bdon't\b/g, "do not"],
];

// Main normalization function
export const normalizeText = (text) => {
  if (typeof text !== "string" || !text.trim()) {
    return "";
  }

  let normalized = text.normalize("NFKC").toLowerCase().trim();

  normalized = normalized.replace(/[’‘]/g, "'");

  for (const [pattern, replacement] of PHRASE_MAPPINGS) {
    normalized = normalized.replace(pattern, replacement);
  }

  normalized = normalized.replace(/\b(\d+)(st|nd|rd|th)\b/g, "$1");

  normalized = normalized
    .replace(/\bsem(?:ester)?(\d+)\b/g, "semester $1")
    .replace(/\b(\d+)sem(?:ester)?\b/g, "$1 semester");

  normalized = normalized.replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ");

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const normalizedTokens = tokens.map((token) => {
    return Object.hasOwn(WORD_MAPPINGS, token) ? WORD_MAPPINGS[token] : token;
  });

  normalized = normalizedTokens.join(" ").replace(/\s+/g, " ").trim();

  normalized = normalized.replace(/\b(\d+)\s+semester\b/g, "semester $1");

  return normalized;
};
