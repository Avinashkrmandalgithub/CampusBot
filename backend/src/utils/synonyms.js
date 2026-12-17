// 1. Synonym groups
const SYNONYM_GROUPS = [
  // Academics
  ["exam", "exams", "examination", "examinations"],

  ["schedule", "timetable", "routine", "datesheet"],

  ["result", "results"],

  ["semester", "semesters"],

  ["practical", "practicals"],

  ["assignment", "assignments"],

  ["syllabus", "syllabi"],

  ["course", "courses", "programme", "programmes"],

  ["subject", "subjects"],

  ["class", "classes"],

  ["laboratory", "laboratories", "lab", "labs"],

  // Admission
  ["admission", "admissions"],

  ["registration", "register", "registrations"],

  ["application", "applications", "apply", "applying"],

  ["eligibility", "eligible"],

  ["document", "documents"],

  ["certificate", "certificates"],

  // Finance
  ["fee", "fees"],

  ["payment", "payments", "pay", "paying"],

  ["scholarship", "scholarships"],

  ["installment", "installments", "instalment", "instalments"],

  ["refund", "refunds"],

  // Campus facilities
  ["library", "libraries"],

  ["book", "books"],

  ["hostel", "hostels", "accommodation"],

  ["transport", "transportation"],

  ["bus", "buses"],

  ["facility", "facilities", "amenity", "amenities"],

  ["canteen", "cafeteria"],

  ["wifi", "wireless"],

  // Placement
  ["placement", "placements"],

  ["job", "jobs", "employment"],

  ["internship", "internships"],

  ["recruiter", "recruiters"],

  ["company", "companies"],

  ["salary", "salaries"],

  // Faculty
  ["faculty", "teacher", "teachers", "professor", "professors"],

  ["department", "departments"],

  // Events
  ["event", "events"],

  ["fest", "festival", "festivals"],

  ["workshop", "workshops"],

  ["seminar", "seminars"],

  ["hackathon", "hackathons"],

  ["competition", "competitions"],

  // Notices
  ["notice", "notices", "announcement", "announcements", "circular"],

  ["update", "updates"],

  ["holiday", "holidays"],

  ["deadline", "deadlines"],

  // General
  ["timing", "timings", "hours"],

  ["date", "dates"],

  ["location", "address"],

  ["contact", "contacts"],

  ["ranking", "rankings"],

  ["creator", "creators", "created", "developed", "built"],

  ["university", "universities"],
];

// 2. Build synonym lookup maps
const synonymMap = new Map();
const conceptMap = new Map();

for (const group of SYNONYM_GROUPS) {
  const primaryWord = group[0];

  for (const word of group) {
    synonymMap.set(word, group);
    conceptMap.set(word, primaryWord);
  }
}

// 3. Protected words
const PROTECTED_WORDS = new Set([
  "bca",
  "mca",
  "bba",
  "mba",
  "btech",
  "mtech",
  "bsc",
  "msc",
  "bcom",
  "mcom",
  "ba",
  "ma",
  "phd",
  "bpharm",
  "dpharm",
  "llb",
  "llm",
  "gnm",
  "bwu",
  "cgpa",
  "sgpa",
  "gpa",
  "ai",
  "ml",
  "cs",
  "cse",
  "it",
  "dsa",
  "daa",
  "dbms",
  "os",
  "id",
  "pdf",
]);

// 4. Campus vocabulary for typo correction
const CAMPUS_DICTIONARY = [
  ...new Set([
    ...SYNONYM_GROUPS.flat(),

    "brainware",
    "campusbot",
    "campus",
    "university",
    "college",
    "academic",
    "academics",
    "student",
    "students",
    "attendance",
    "administration",
    "infrastructure",
    "curriculum",
    "evaluation",
    "assessment",
    "examination",
    "graduation",
    "undergraduate",
    "postgraduate",
    "recruitment",
    "admit",
    "card",
    "portal",
    "password",
    "login",
    "download",
    "online",
    "offline",
    "information",
    "procedure",
    "process",
    "duration",
    "availability",
    "available",
    "required",
    "requirements",
    "verification",
    "enrollment",
    "admitcard",
    "marksheet",
    "backlog",
    "supplementary",
    "internal",
    "external",
    "midterm",
    "convocation",
    "orientation",
    "induction",
    "auditorium",
    "classroom",
    "building",
    "principal",
    "registrar",
    "director",
    "helpdesk",
    "support",
    "medical",
    "emergency",
    "sports",
    "playground",
    "gymnasium",
    "mess",
    "canteen",
    "accreditation",
    "approval",
    "recognition",
    "contact",
    "telephone",
    "website",
    "email",
  ]),
];

const dictionarySet = new Set(CAMPUS_DICTIONARY);

// 5. Optimal String Alignment Distance
export const editDistance = (a, b) => {
  if (a === b) return 0;

  const m = a.length;
  const n = b.length;

  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) {
    dp[i][0] = i;
  }

  for (let j = 0; j <= n; j++) {
    dp[0][j] = j;
  }

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      dp[i][j] = Math.min(
        dp[i - 1][j] + 1, // Deletion
        dp[i][j - 1] + 1, // Insertion
        dp[i - 1][j - 1] + cost, // Replacement
      );

      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }

  return dp[m][n];
};

// 6. Typo correction cache
const correctionCache = new Map();
const MAX_CACHE_SIZE = 1000;

// 7. Correct individual spelling mistakes
export const correctTypo = (word) => {
  if (!word || typeof word !== "string") {
    return "";
  }

  const normalizedWord = word.toLowerCase().trim();

  if (normalizedWord.length < 5 || normalizedWord.length > 30) {
    return normalizedWord;
  }

  if (PROTECTED_WORDS.has(normalizedWord) || !/^[a-z]+$/.test(normalizedWord)) {
    return normalizedWord;
  }

  // Already a known word
  if (dictionarySet.has(normalizedWord)) {
    return normalizedWord;
  }

  // Return cached correction
  if (correctionCache.has(normalizedWord)) {
    return correctionCache.get(normalizedWord);
  }

  let bestMatch = normalizedWord;
  let minimumDistance = Infinity;
  let ambiguous = false;

  // Conservative correction threshold

  const maxDistance = normalizedWord.length >= 9 ? 2 : 1;

  for (const candidate of CAMPUS_DICTIONARY) {
    // Skip impossible matches

    if (Math.abs(candidate.length - normalizedWord.length) > maxDistance) {
      continue;
    }

    const distance = editDistance(normalizedWord, candidate);

    if (distance < minimumDistance) {
      minimumDistance = distance;
      bestMatch = candidate;
      ambiguous = false;
    } else if (distance === minimumDistance) {
      // Two equally close candidates belonging
      // to different concepts are ambiguous.

      const currentConcept = conceptMap.get(bestMatch) || bestMatch;

      const candidateConcept = conceptMap.get(candidate) || candidate;

      if (currentConcept !== candidateConcept) {
        ambiguous = true;
      }
    }
  }

  const correctedWord =
    minimumDistance <= maxDistance && !ambiguous ? bestMatch : normalizedWord;

  // Bound cache memory usage
  if (correctionCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = correctionCache.keys().next().value;
    correctionCache.delete(oldestKey);
  }

  correctionCache.set(normalizedWord, correctedWord);
  return correctedWord;
};

// 8. Convert word into canonical concept
export const concept = (word) => {
  const correctedWord = correctTypo(word);
  return conceptMap.get(correctedWord) || correctedWord;
};

// 9. Get synonyms of a single word
export const getSynonyms = (word) => {
  const correctedWord = correctTypo(word);

  const group = synonymMap.get(correctedWord);

  return group ? [...group] : [correctedWord];
};

// 10. Expand query words
export const expandWords = (words) => {
  if (!Array.isArray(words)) {
    return [];
  }

  const expanded = new Set();

  for (const word of words) {
    if (typeof word !== "string" || !word.trim()) {
      continue;
    }

    const originalWord = word.toLowerCase().trim();
    const correctedWord = correctTypo(originalWord);

    // Preserve original word
    expanded.add(originalWord);

    // Add corrected spelling
    expanded.add(correctedWord);

    // Add related synonyms
    const synonyms = synonymMap.get(correctedWord);

    if (synonyms) {
      for (const synonym of synonyms) {
        expanded.add(synonym);
      }
    }
  }

  return [...expanded];
};

// 11. Correct complete normalized query
export const correctQuery = (text) => {
  if (!text || typeof text !== "string") {
    return "";
  }

  return text
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .map((word) => correctTypo(word))
    .join(" ");
};
