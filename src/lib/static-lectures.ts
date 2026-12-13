// جامعات ودروس ماستر مضافة تحريريًا بروابط رسمية خارجية، تظهر في قسم المحاضرات
// إلى جانب بيانات قاعدة البيانات. كل جامعة: تخصصات، وكل تخصص: مقاييس، وكل مقياس: ملفات وروابط.
export type StaticLectureFile = { title: string; type: string; url: string };
export type StaticLectureModule = {
  name: string;
  slug: string;
  semester: number;
  files: StaticLectureFile[];
};
export type StaticLectureSpecialty = {
  name: string;
  slug: string;
  level: "M1" | "M2";
  modules: StaticLectureModule[];
};
export type StaticLectureUniversity = {
  nameAr: string;
  slug: string;
  city: string;
  logoUrl: string | null;
  specialties: StaticLectureSpecialty[];
};

export const STATIC_LECTURE_UNIVERSITIES: StaticLectureUniversity[] = [
  {
    nameAr: "جامعة عبد الحفيظ بوالصوف ميلة",
    slug: "mila",
    city: "ميلة",
    logoUrl: null,
    specialties: [
      {
        name: "الرياضيات التطبيقية",
        slug: "mathematiques-appliquees-m1",
        level: "M1",
        modules: [
          {
            name: "مدخل إلى العمليات العشوائية",
            slug: "processus-aleatoires",
            semester: 1,
            files: [
              {
                title: "سلاسل ماركوف — درس Ghezal Ahmed",
                type: "cours",
                url: "https://elearning.centre-univ-mila.dz/a2024/pluginfile.php/93992/mod_folder/content/0/D%C3%A9finition%20et%20premi%C3%A8res%20propri%C3%A9t%C3%A9s%20dune%20cha%C3%AEne%20de%20Markov/Cours%2001%20.pdf?forcedownload=1",
              },
              {
                title: "التوقع الشرطي — درس Ghezal Ahmed",
                type: "cours",
                url: "https://elearning.centre-univ-mila.dz/a2024/pluginfile.php/94025/mod_folder/content/0/Conditionnement/Cours%201.pdf?forcedownload=1",
              },
              {
                title: "سلاسل تمارين العمليات العشوائية",
                type: "td",
                url: "https://elearning.centre-univ-mila.dz/a2025/pluginfile.php/127135/mod_resource/content/1/series de TD.pdf",
              },
            ],
          },
          {
            name: "نظرية الرسوم البيانية",
            slug: "theorie-des-graphes",
            semester: 1,
            files: [
              {
                title: "درس نظرية الرسوم البيانية — ماستر",
                type: "cours",
                url: "https://elearning.centre-univ-mila.dz/a2025/pluginfile.php/143960/mod_resource/content/1/Cours%20theorie%20des%20graphes%20master.pdf",
              },
            ],
          },
          {
            name: "البرمجة الخطية",
            slug: "programmation-lineaire",
            semester: 1,
            files: [
              {
                title: "درس البرمجة الخطية",
                type: "cours",
                url: "https://elearning.centre-univ-mila.dz/a2025/pluginfile.php/125024/mod_resource/content/1/Cours%20programmation%20lin%C3%A9aire.pdf",
              },
            ],
          },
          {
            name: "الأنظمة الديناميكية",
            slug: "systemes-dynamiques",
            semester: 1,
            files: [
              {
                title: "صفحة مقرر مدخل إلى الأنظمة الديناميكية",
                type: "other",
                url: "https://elearning.centre-univ-mila.dz/a2024/course/view.php?id=1382",
              },
            ],
          },
          {
            name: "نظرية التوزيعات",
            slug: "theorie-des-distributions",
            semester: 1,
            files: [
              {
                title: "درس وأعمال موجهة نظرية التوزيعات — مجلد Drive",
                type: "cours",
                url: "https://drive.google.com/drive/folders/1EjCYyGyqxeiwl8NKtH-GG9e-FIde3MFn",
              },
            ],
          },
          {
            name: "أنصاف الزمر",
            slug: "semi-groupes",
            semester: 2,
            files: [
              {
                title: "درس وأعمال موجهة أنصاف الزمر — مجلد Drive",
                type: "cours",
                url: "https://drive.google.com/drive/folders/1EBTXr0NRu3oCfBUio5nfaWvA_nyIcyRF",
              },
            ],
          },
          {
            name: "التوافقيات",
            slug: "combinatoire",
            semester: 1,
            files: [
              {
                title: "مدخل إلى التوافقيات — الفصل الأول Bazeniar",
                type: "cours",
                url: "https://elearning.univ-mila.dz/a2025/pluginfile.php/140858/mod_resource/content/1/Chapitre1-combinatoire.pdf",
              },
              {
                title: "سلسلة تمارين التوافقيات مع الحل",
                type: "td",
                url: "https://elearning.univ-mila.dz/a2025/pluginfile.php/143233/mod_resource/content/1/Combinatoire-TD1%2BSol.pdf",
              },
            ],
          },
          {
            name: "معادلات الفروق",
            slug: "equations-aux-differences",
            semester: 1,
            files: [
              {
                title: "صفحة مقرر معادلات الفروق — Yacine Halim",
                type: "other",
                url: "https://elearning.centre-univ-mila.dz/a2024/course/view.php?id=79",
              },
            ],
          },
          {
            name: "السلاسل الزمنية",
            slug: "series-chronologiques",
            semester: 2,
            files: [
              {
                title: "ملخص السلاسل الزمنية — Boularouk Yakoub",
                type: "resume",
                url: "https://elearning.univ-mila.dz/a2026/course/info.php?id=399",
              },
            ],
          },
          {
            name: "برنامج التخصص",
            slug: "programme",
            semester: 1,
            files: [
              {
                title: "برنامج ماستر الرياضيات التطبيقية — ميلة",
                type: "other",
                url: "https://elearning.centre-univ-mila.dz/a2024/pluginfile.php/94028/mod_resource/content/1/Mila-%20Master%20MA.pdf",
              },
            ],
          },
        ],
      },
      {
        name: "الرياضيات التطبيقية",
        slug: "mathematiques-appliquees-m2",
        level: "M2",
        modules: [
          {
            name: "الأمثلية غير الخطية مع القيود",
            slug: "optimisation-non-lineaire",
            semester: 3,
            files: [
              {
                title: "صفحة مقرر الأمثلية غير الخطية",
                type: "other",
                url: "https://elearning.centre-univ-mila.dz/a2024/course/view.php?id=1901&lang=en",
              },
            ],
          },
        ],
      },
      {
        name: "الرياضيات التطبيقية",
        slug: "mathematiques-appliquees-m2-redaction",
        level: "M2",
        modules: [
          {
            name: "الكتابة العلمية في الرياضيات",
            slug: "redaction-scientifique",
            semester: 3,
            files: [
              {
                title: "كتاب الكتابة العلمية في الرياضيات — Yacine Halim",
                type: "book",
                url: "https://elearning.univ-mila.dz/a2026/pluginfile.php/101542/mod_resource/content/1/Reda.pdf",
              },
            ],
          },
        ],
      },
      {
        name: "الرياضيات الأساسية",
        slug: "mathematiques-fondamentales-m2",
        level: "M2",
        modules: [
          {
            name: "نظرية الزمر 2",
            slug: "theorie-des-groupes-2",
            semester: 3,
            files: [
              {
                title: "صفحة مقرر نظرية الزمر 2",
                type: "other",
                url: "https://elearning.centre-univ-mila.dz/a2025/course/view.php?id=1394&lang=en",
              },
            ],
          },
          {
            name: "الطوبولوجيا الجبرية 2",
            slug: "topologie-algebrique-2",
            semester: 3,
            files: [
              {
                title: "صفحة مقرر الطوبولوجيا الجبرية 2",
                type: "other",
                url: "https://elearning.centre-univ-mila.dz/a2025/course/view.php?id=1260&lang=ar",
              },
            ],
          },
        ],
      },
    ],
  },
];
