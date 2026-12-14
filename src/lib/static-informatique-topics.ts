// قسم الإعلام الآلي داخل DocMath DZ — موقع داخل الموقع (طلب المستخدم 2026-12-14).
// عينة تجريبية أولى: مواضيع رسمية PDF من مواقع الجامعات نفسها، تُعرض
// بقارئ مباشر مع زر المصدر الأصلي، دون نسخ النصوص. كل رابط مُتحقق منه
// حيًا (HTTP 200) يوم الإضافة. التوسع لاحقًا بنفس النمط: أضف عنصرًا هنا.
export type InformatiqueTopic = {
  slug: string;
  title: string;
  university: string;
  universityAr: string;
  year: number;
  specialty: string;
  specialtyAr: string;
  module: string;
  durationMinutes?: number;
  pdfUrl: string;
  solutionUrl?: string;
  hasSolution: boolean;
};

export const INFORMATIQUE_SPECIALTIES = [
  { slug: "algorithmique", nameAr: "الخوارزميات والتعقيد", name: "Algorithmique avancée et complexité" },
  { slug: "bases-de-donnees", nameAr: "قواعد البيانات", name: "Bases de données" },
  { slug: "genie-logiciel", nameAr: "هندسة البرمجيات", name: "Génie logiciel" },
  { slug: "reseaux", nameAr: "الشبكات", name: "Réseaux" },
  { slug: "systemes", nameAr: "الأنظمة وأنظمة التشغيل", name: "Systèmes et systèmes d'exploitation" },
  { slug: "intelligence-artificielle", nameAr: "الذكاء الاصطناعي وتعلم الآلة", name: "Intelligence artificielle et apprentissage automatique" },
  { slug: "securite", nameAr: "أمن المعلومات", name: "Sécurité informatique" },
  { slug: "asd", nameAr: "هياكل البيانات والخوارزميات", name: "Algorithmique et structures de données" },
] as const;

export const INFORMATIQUE_TOPICS: InformatiqueTopic[] = [
  {
    slug: "usthb-2019-bases-de-donnees-genie-logiciel-corrige",
    title: "USTHB 2019-2020 — Bases de données et Génie logiciel (SIGL), avec corrigé",
    university: "USTHB", universityAr: "جامعة هواري بومدين للعلوم والتكنولوجيا",
    year: 2019, specialty: "genie-logiciel", specialtyAr: "هندسة البرمجيات وقواعد البيانات",
    module: "Bases de données, Génie logiciel", durationMinutes: 120,
    pdfUrl: "https://finfo.usthb.dz/storage/disk/SIGL-Matiere2-BD-2019-Corrige.pdf",
    hasSolution: true,
  },
  {
    slug: "usthb-2019-algorithmique-complexite-systemes-rsi",
    title: "USTHB 2019-2020 — Algorithmique avancée, complexité et systèmes d'exploitation (RSI)",
    university: "USTHB", universityAr: "جامعة هواري بومدين للعلوم والتكنولوجيا",
    year: 2019, specialty: "algorithmique", specialtyAr: "الخوارزميات والتعقيد",
    module: "Algorithmique avancée et complexité, Systèmes d'exploitation", durationMinutes: 90,
    pdfUrl: "https://finfo.usthb.dz/storage/disk/Complexite-Sujet-RSI.pdf",
    hasSolution: false,
  },
  {
    slug: "usthb-2017-bases-de-donnees-sigl",
    title: "USTHB 2017-2018 — Bases de données (SIGL), avec corrigé",
    university: "USTHB", universityAr: "جامعة هواري بومدين للعلوم والتكنولوجيا",
    year: 2017, specialty: "bases-de-donnees", specialtyAr: "قواعد البيانات",
    module: "Bases de données", durationMinutes: 120,
    pdfUrl: "https://finfo.usthb.dz/storage/disk/Sujet-BD_2017_SIGL.pdf",
    solutionUrl: "https://finfo.usthb.dz/storage/disk/Sujet-BD_2017_FINAL-corrige.pdf",
    hasSolution: true,
  },
  {
    slug: "usthb-2017-genie-logiciel-sigl",
    title: "USTHB 2017-2018 — Génie logiciel (SIGL)",
    university: "USTHB", universityAr: "جامعة هواري بومدين للعلوم والتكنولوجيا",
    year: 2017, specialty: "genie-logiciel", specialtyAr: "هندسة البرمجيات",
    module: "Génie logiciel", durationMinutes: 120,
    pdfUrl: "https://finfo.usthb.dz/storage/disk/Sujet-GL-2017.pdf",
    hasSolution: false,
  },
  {
    slug: "batna2-2018-algorithmes-distribues-corrige",
    title: "Batna 2 2018 — Algorithmes distribués, avec corrigé type",
    university: "Université Batna 2", universityAr: "جامعة باتنة 2",
    year: 2018, specialty: "systemes", specialtyAr: "الأنظمة الموزعة",
    module: "Algorithmes distribués", durationMinutes: 120,
    pdfUrl: "https://staff.univ-batna2.dz/sites/default/files/hamouma-moumen/files/sujet_2.pdf",
    solutionUrl: "https://staff.univ-batna2.dz/sites/default/files/hamouma-moumen/files/correction_sujet_2.pdf",
    hasSolution: true,
  },
  {
    slug: "usthb-2012-intelligence-artificielle-resolution-connaissances",
    title: "USTHB 2012-2013 — Intelligence artificielle : résolution de problèmes et représentation des connaissances",
    university: "USTHB", universityAr: "جامعة هواري بومدين للعلوم والتكنولوجيا",
    year: 2012, specialty: "intelligence-artificielle", specialtyAr: "الذكاء الاصطناعي",
    module: "Résolution de problèmes, Représentation des connaissances",
    pdfUrl: "https://finfo.usthb.dz/storage/disk/IAl_2012-2013_Resol_ProblemeRep_Connaissances.pdf",
    hasSolution: false,
  },
  {
    slug: "usthb-2013-systeme-exploitation",
    title: "USTHB 2013-2014 — Système d'exploitation",
    university: "USTHB", universityAr: "جامعة هواري بومدين للعلوم والتكنولوجيا",
    year: 2013, specialty: "systemes", specialtyAr: "أنظمة التشغيل",
    module: "Système d'exploitation", durationMinutes: 60,
    pdfUrl: "https://finfo.usthb.dz/storage/disk/Syst_Expl_2013-2014.pdf",
    hasSolution: false,
  },
  {
    slug: "usthb-2013-genie-logiciel-systemes-informatiques",
    title: "USTHB 2013-2014 — Génie logiciel (Systèmes informatiques)",
    university: "USTHB", universityAr: "جامعة هواري بومدين للعلوم والتكنولوجيا",
    year: 2013, specialty: "genie-logiciel", specialtyAr: "هندسة البرمجيات",
    module: "Génie logiciel",
    pdfUrl: "https://finfo.usthb.dz/storage/disk/SI_Genie_Logiciel_2013-2014.pdf",
    hasSolution: false,
  },
];

export const INFORMATIQUE_UNIVERSITIES = Array.from(
  new Map(INFORMATIQUE_TOPICS.map((t) => [t.university, { name: t.university, nameAr: t.universityAr }])).values(),
);
