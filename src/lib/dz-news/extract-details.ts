/**
 * Source-faithful extraction of Algerian doctorate announcement details:
 * dates (registration start/end, exam date), official registration portal,
 * detected mathematics specialties, and clean excerpt text. Never invents data.
 */

export type ExtractedDetails = {
  pdfUrls: string[];
  registrationUrl: string;
  registrationStart: string;
  registrationEnd: string;
  examDate: string;
  specialties: string[];
  summaryText: string;
};

const MONTH_MAP: Record<string, number> = {
  // French
  janvier: 1, janv: 1, jan: 1,
  fevrier: 2, février: 2, fev: 2, fév: 2, feb: 2,
  mars: 3, mar: 3,
  avril: 4, avr: 4, apr: 4,
  mai: 5, may: 5,
  juin: 6, jun: 6,
  juillet: 7, juil: 7, jul: 7,
  aout: 8, août: 8, aug: 8,
  septembre: 9, sept: 9, sep: 9,
  octobre: 10, oct: 10,
  novembre: 11, nov: 11,
  decembre: 12, décembre: 12, dec: 12, déc: 12,
  // Arabic (Maghreb + Mashreq spellings)
  جانفي: 1, يناير: 1,
  فيفري: 2, فبراير: 2,
  مارس: 3,
  أفريل: 4, افريل: 4, أبريل: 4, ابريل: 4,
  ماي: 5, مايو: 5,
  جوان: 6, يونيو: 6,
  جويلية: 7, يوليو: 7,
  أوت: 8, اوت: 8, أغسطس: 8, اغسطس: 8,
  سبتمبر: 9,
  أكتوبر: 10, اكتوبر: 10,
  نوفمبر: 11, توفبر: 11,
  ديسمبر: 12,
};

function toIso(y: number, m: number, d: number): string {
  if (y < 2025 || y > 2030 || m < 1 || m > 12 || d < 1 || d > 31) return "";
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** Extract all valid YYYY-MM-DD dates from a snippet in order of appearance. */
export function extractAllDates(text: string): string[] {
  const found: Array<{ idx: number; iso: string }> = [];
  // DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
  for (const m of text.matchAll(/\b(\d{1,2})[/.-](\d{1,2})[/.-](202\d)\b/g)) {
    const iso = toIso(+m[3], +m[2], +m[1]);
    if (iso) found.push({ idx: m.index ?? 0, iso });
  }
  // YYYY-MM-DD
  for (const m of text.matchAll(/\b(202\d)-(\d{1,2})-(\d{1,2})\b/g)) {
    const iso = toIso(+m[1], +m[2], +m[3]);
    if (iso) found.push({ idx: m.index ?? 0, iso });
  }
  // DD Month YYYY (FR / AR / EN)
  const monthNames = Object.keys(MONTH_MAP).join("|");
  const rx = new RegExp(`(\\d{1,2})\\s+(${monthNames})\\.?\\s+(202\\d)`, "gi");
  for (const m of text.matchAll(rx)) {
    const mon = MONTH_MAP[m[2].toLowerCase()];
    if (mon) {
      const iso = toIso(+m[3], mon, +m[1]);
      if (iso) found.push({ idx: m.index ?? 0, iso });
    }
  }
  // Month DD, YYYY (EN)
  const rxEn = new RegExp(`(${monthNames})\\.?\\s+(\\d{1,2})\\s*,\\s*(202\\d)`, "gi");
  for (const m of text.matchAll(rxEn)) {
    const mon = MONTH_MAP[m[1].toLowerCase()];
    if (mon) {
      const iso = toIso(+m[3], mon, +m[2]);
      if (iso) found.push({ idx: m.index ?? 0, iso });
    }
  }
  found.sort((a, b) => a.idx - b.idx);
  return [...new Set(found.map((f) => f.iso))];
}

function datesNear(text: string, keywordRx: RegExp): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(keywordRx)) {
    const start = Math.max(0, (m.index ?? 0) - 40);
    const slice = text.slice(start, (m.index ?? 0) + 180);
    for (const d of extractAllDates(slice)) if (!out.includes(d)) out.push(d);
  }
  return out;
}

export type SpecialtyTag = {
  key: string;
  labelAr: string;
  labelFr: string;
  rx: RegExp;
  /** Keywords to match against Prisma Specialty.name / Specialty.nameAr */
  dbMatch: RegExp;
};

export const MATH_SPECIALTY_CATALOG: SpecialtyTag[] = [
  {
    key: "prob-stat",
    labelAr: "الاحتمالات والإحصاء وعلم المعطيات",
    labelFr: "Probabilités, Statistique et Science des Données",
    rx: /(إحصاء|الإحصاء|احتمالات|الاحتمالات|علم المعطيات|علم البيانات|statistiques?|probabilit[ée]s?|science des donn[ée]es|data science|stochastique|actuariat)/i,
    dbMatch: /(statist|probab|stochast|إحصاء|احتمال)/i,
  },
  {
    key: "applied-math",
    labelAr: "الرياضيات التطبيقية والنمذجة",
    labelFr: "Mathématiques Appliquées et Modélisation",
    rx: /(رياضيات تطبيقية|الرياضيات التطبيقية|النمذجة|الذكاء الاصطناعي|تعلم الآلة|math[ée]matiques appliqu[ée]es|applied mathematics|mod[ée]lisation|apprentissage automatique|biomath)/i,
    dbMatch: /(applied|modelling|modeling|computational|تطبيقية|نمذجة)/i,
  },
  {
    key: "or-opt",
    labelAr: "بحوث العمليات والأمثلية",
    labelFr: "Recherche Opérationnelle et Optimisation",
    rx: /(بحوث العمليات|البحث العملياتي|الأمثلية|المساعدة على اتخاذ القرار|recherche op[ée]rationnelle|optimisation|aide [àa] la d[ée]cision|th[ée]orie des graphes)/i,
    dbMatch: /(operations research|optim|discrete|graph|convex|عمليات|أمثلية)/i,
  },
  {
    key: "analysis",
    labelAr: "التحليل الرياضي والمعادلات التفاضلية",
    labelFr: "Analyse Mathématique et Équations Différentielles",
    rx: /(التحليل الرياضي|التحليل الدالي|التحليل الحقيقي|التحليل المركب|معادلات تفاضلية|المعادلات التفاضلية|analyse (?:math|fonctionnelle|r[ée]elle|complexe|harmonique)|[ée]quations? (?:diff[ée]rentielles|aux d[ée]riv[ée]es partielles)|\bEDP\b|syst[eè]mes? dynamiques?)/i,
    dbMatch: /(analysis|differential|calculus|تحليل|تفاضلية)/i,
  },
  {
    key: "num-analysis",
    labelAr: "التحليل العددي والحساب العلمي",
    labelFr: "Analyse Numérique et Calcul Scientifique",
    rx: /(تحليل عددي|التحليل العددي|الحساب العلمي|analyse num[ée]rique|calcul scientifique)/i,
    dbMatch: /(numerical|computational|عددي|حاسوبية)/i,
  },
  {
    key: "algebra",
    labelAr: "الجبر ونظرية الأعداد",
    labelFr: "Algèbre et Théorie des Nombres",
    rx: /((?<![\u0600-\u06FF])(?:ال)?جبر(?![\u0600-\u06FF])|نظرية الأعداد|alg[eè]bre|th[ée]orie des nombres)/i,
    dbMatch: /(algebra|جبر)/i,
  },
  {
    key: "geometry",
    labelAr: "الهندسة والطوبولوجيا",
    labelFr: "Géométrie et Topologie",
    rx: /(هندسة تفاضلية|طوبولوجيا|الطوبولوجيا|g[ée]om[ée]trie diff[ée]rentielle|topologie)/i,
    dbMatch: /(geometry|topology|manifold|هندسة|طوبولوجيا)/i,
  },
];

export function extractDetails(title: string, body: string, pdfUrls: string[], sourceUrl: string): ExtractedDetails {
  const full = `${title}\n${body}`;

  // 1. Registration dates (start & end / deadline)
  const regWindow = datesNear(
    full,
    /(إيداع الترشح|بداية التسجيل|التسجيلات|فتح التسجيل|آخر أجل|إلى غاية|d[ée]p[oô]t des candidatures|inscriptions?|date limite|cl[ôo]ture|du\s+\d{1,2})/gi,
  );
  let registrationStart = "";
  let registrationEnd = "";
  if (regWindow.length >= 2) {
    const sorted = [...regWindow].sort();
    registrationStart = sorted[0];
    registrationEnd = sorted[sorted.length - 1];
  } else if (regWindow.length === 1) {
    // Determine if it's framed as a deadline/end
    if (/(آخر أجل|إلى غاية|avant le|jusqu'au|date limite|cl[ôo]ture)/i.test(full)) {
      registrationEnd = regWindow[0];
    } else {
      registrationStart = regWindow[0];
    }
  }

  // 2. Exam / competition date
  const examDates = datesNear(
    full,
    /(إجراء المسابقة|تاريخ المسابقة|تنظيم المسابقة|الاختبار الكتابي|date du concours|d[ée]roulement|[ée]preuves? [ée]crites?|aura lieu le|concours.*le\s+\d{1,2})/gi,
  );
  const examDate = examDates.find((d) => !registrationEnd || d >= registrationEnd) || examDates[0] || "";

  // 3. Official registration portal URL
  let registrationUrl = "";
  const urlMatch = full.match(/https?:\/\/(?:progres\.mesrs\.dz[^\s"'<>)]*|[^\s"'<>)]*(?:webdoctorat|inscription|doctorat-inscription)[^\s"'<>)]*)/i);
  if (urlMatch) {
    registrationUrl = urlMatch[0].replace(/[.,;،)]+$/, "");
  } else if (/(progres|بروغرس|بروغراس|webdoctorat)/i.test(full)) {
    registrationUrl = "https://progres.mesrs.dz/webdoctorat/";
  }

  // 4. Detected mathematics specialties
  const specialties = MATH_SPECIALTY_CATALOG.filter((s) => s.rx.test(full)).map((s) => s.key);
  if (!specialties.length) specialties.push("applied-math");

  // 5. Deduplicated PDF URLs
  const cleanPdfs = [...new Set([...pdfUrls, ...(/\.pdf(?:\?|$)/i.test(sourceUrl) ? [sourceUrl] : [])])];

  // 6. Clean, readable excerpt from actual announcement text (never invented)
  const cleanedLines = body
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length > 3 && !/^[|•·\-_=]+$/.test(l));
  const summaryText = cleanedLines.join("\n").slice(0, 1400).trim();

  return {
    pdfUrls: cleanPdfs,
    registrationUrl,
    registrationStart,
    registrationEnd,
    examDate,
    specialties,
    summaryText,
  };
}

/** Effective expiration date for sorting & status display. */
export function effectiveExpiry(item: { deadline?: string; registrationEnd?: string; examDate?: string }): string {
  return item.deadline || item.registrationEnd || item.examDate || "";
}

export function daysUntil(iso: string): number | null {
  if (!iso) return null;
  const ts = Date.parse(`${iso}T23:59:59Z`);
  if (!Number.isFinite(ts)) return null;
  return Math.ceil((ts - Date.now()) / 86_400_000);
}

export function isAnnouncementExpired(item: { closed?: boolean; deadline?: string; registrationEnd?: string; examDate?: string }): boolean {
  if (item.closed) return true;
  const exp = effectiveExpiry(item);
  if (!exp) return false;
  const left = daysUntil(exp);
  return left !== null && left < 0;
}

/** Sort announcements by expiration date: active soonest expiry first → active without expiry (newest) → expired/closed last. */
export function sortNewsByExpiry<T extends { closed?: boolean; deadline?: string; registrationEnd?: string; examDate?: string; publishedAt: string }>(
  items: T[],
): T[] {
  return [...items].sort((a, b) => {
    const aExp = isAnnouncementExpired(a);
    const bExp = isAnnouncementExpired(b);
    if (aExp !== bExp) return aExp ? 1 : -1;

    const da = effectiveExpiry(a);
    const db = effectiveExpiry(b);

    if (!aExp) {
      // Both active: soonest deadline first; items with a deadline before items without one.
      if (da && db) return da.localeCompare(db);
      if (da) return -1;
      if (db) return 1;
      return b.publishedAt.localeCompare(a.publishedAt);
    }
    // Both expired/closed: most recently expired / published first.
    const ea = da || a.publishedAt;
    const eb = db || b.publishedAt;
    return eb.localeCompare(ea);
  });
}
