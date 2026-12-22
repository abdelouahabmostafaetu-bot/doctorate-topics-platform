import { prisma } from "@/lib/prisma";

export type CourseMode = "online_live" | "recorded" | "onsite" | "hybrid";
export type CourseAccent = "emerald" | "sky" | "amber" | "violet" | "rose";

export type CourseCardDTO = {
  id: string;
  slug: string;
  title: string;
  professorName: string;
  professorTitle: string | null;
  specialty: string | null;
  level: string | null;
  shortDesc: string;
  description: string;
  syllabus: string[];
  priceDzd: number | null;
  priceNote: string | null;
  mode: string;
  durationText: string | null;
  scheduleText: string | null;
  startDateText: string | null;
  seatsText: string | null;
  whatsapp: string;
  phone: string | null;
  telegram: string | null;
  facebook: string | null;
  email: string | null;
  officialUrl: string | null;
  accentColor: string;
  featured: boolean;
  published: boolean;
  likesCount: number;
  likedByMe: boolean;
  avgRating: number;
  ratingsCount: number;
  myRating: number | null;
  isDemo?: boolean;
  isStatic?: boolean;
  imageUrl?: string | null;
};

export const COURSE_MODE_LABELS: Record<string, string> = {
  online_live: "مباشر عن بُعد",
  recorded: "دروس مسجلة",
  onsite: "حضوري",
  hybrid: "حضوري + عن بُعد",
};

export function getCourseModeLabel(mode: string): string {
  return COURSE_MODE_LABELS[mode] ?? "عن بُعد";
}

export function formatCoursePrice(
  priceDzd?: number | null,
  priceNote?: string | null,
): string {
  if (priceNote && priceNote.trim()) return priceNote.trim();
  if (typeof priceDzd === "number" && priceDzd > 0) {
    return `${priceDzd.toLocaleString("en-US")} دج`;
  }
  return "يُحدد عند التواصل";
}

export function buildWhatsAppUrl(
  raw: string,
  courseTitle: string,
  professorName: string,
): string | null {
  const cleaned = (raw || "").trim();
  if (!cleaned) return null;

  const text = encodeURIComponent(
    `السلام عليكم أستاذ ${professorName}، أرغب في الاستفسار والتسجيل في دورة "${courseTitle}" المعروضة على منصة DocMath DZ.`,
  );

  if (/^https?:\/\//i.test(cleaned)) {
    const sep = cleaned.includes("?") ? "&" : "?";
    return cleaned.includes("text=") ? cleaned : `${cleaned}${sep}text=${text}`;
  }

  let digits = cleaned.replace(/[^\d]/g, "");
  if (!digits) return null;
  // تحويل الأرقام الجزائرية المحلية 05/06/07 إلى صيغة دولية 213
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  } else if (digits.length === 10 && digits.startsWith("0")) {
    digits = `213${digits.slice(1)}`;
  }
  return `https://wa.me/${digits}?text=${text}`;
}

export function slugifyCourseTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || "course"}-${suffix}`;
}


// دورات حقيقية أضافها الأدمين — تظهر دائمًا في المقدمة
export const FEATURED_COURSES: CourseCardDTO[] = [
  {
    id: "belkacem-topology",
    slug: "belkacem-topology",
    title: "📐 دورة الطبولوجيا: من الفهم إلى حلّ المسائل",
    professorName: "Abderrahmane Belkacem",
    professorTitle: "Maths Made Easy",
    specialty: "الطبولوجيا",
    level: "سنة ثانية جامعي وما بعدها · تحضير دكتوراه",
    shortDesc:
      "حصص مباشرة عبر Zoom وتسجيلات كاملة عبر Telegram، مع كتاب Problems and Solutions in TOPOLOGY بأكثر من 300 تمرين معظمها مع الحلول.",
    description:
      "لطلبة السنة الثانية جامعي وما بعدها، المقبلين على مسابقات الدكتوراه، وطلبة التحليل الدالي والهندسة التفاضلية وغيرها من المقاييس التي تعتمد على الطبولوجيا. ابنِ أساسًا متينًا في الطبولوجيا، وطوّر مهاراتك في حلّ المسائل، واستعد لمسابقات الدكتوراه والدراسة المتقدمة. التسجيل مفتوح.",
    syllabus: [
      "حصص مباشرة وتفاعلية عبر Zoom",
      "تسجيلات كاملة للدروس عبر Telegram",
      "كتاب مجاني Problems and Solutions in TOPOLOGY: أكثر من 300 تمرين، معظمها مع الحلول، مع ملخصات وتعريفات ورسوم توضيحية",
      "فضاء للمناقشة وطرح الأسئلة ومتابعة التمارين عبر Telegram",
    ],
    priceDzd: null,
    priceNote: "السعر عند الأستاذ",
    mode: "online_live",
    durationText: null,
    scheduleText: null,
    startDateText: "التسجيل مفتوح",
    seatsText: null,
    whatsapp: "0559150549",
    phone: null,
    telegram: null,
    facebook: "https://www.facebook.com/share/1DfBtUf5bt/",
    email: null,
    officialUrl: "https://www.facebook.com/share/p/1CBER82JQ4/",
    accentColor: "sky",
    featured: true,
    published: true,
    likesCount: 0,
    likedByMe: false,
    avgRating: 0,
    ratingsCount: 0,
    myRating: null,
    isStatic: true,
    imageUrl: "/courses/topology-course.svg",
  },
  {
    id: "belkacem-advanced-algebra",
    slug: "belkacem-advanced-algebra",
    title: "🎯 دورة خاصة في الجبر المجرد — The Advanced Algebra Seminar",
    professorName: "Abderrahmane Belkacem",
    professorTitle: "Maths Made Easy",
    specialty: "الجبر المجرد",
    level: "ماستر · تحضير دكتوراه",
    shortDesc:
      "خمسة أجزاء، كل جزء في المتوسط 8 حصص: من الجبر الخطي ونظرية الزمر وغالوا إلى المقاسات والجبر الهمولوجي ونظرية التمثيل، مع مرونة التسجيل في جزء أو جزأين فقط.",
    description:
      "الهدف ليس تعلم كل المجالات المذكورة، بل التحكم في المعارف القاعدية والطرق والمبرهنات التي تجعل دراستها المتقدمة والتحكم فيها أسهل. يمكن للطالب غير المهتم بالتخصص في الجبر المجرد، أو لمن يريد أن يعرف طريقة العمل إن كانت مناسبة له، الاكتفاء بالتسجيل في الجزء الأول أو الجزئين الأول والثاني فقط.",
    syllabus: [
      "الجزء الأول: الجبر الخطي والجبر متعدد الخطية (جبر 2+3+4)",
      "الجزء الثاني: نظرية الزمر + مدخل للحلقات والحقول",
      "الجزء الثالث: نظرية غالوا + مدخل للجبر التبديلي",
      "الجزء الرابع: المقاسات، الجبر الهمولوجي ونظرية الفئات",
      "الجزء الخامس: الجبر غير التبديلي ونظرية التمثيل",
    ],
    priceDzd: null,
    priceNote: "السعر عند الأستاذ",
    mode: "online_live",
    durationText: "40 حصة · نحو 80 ساعة",
    scheduleText: null,
    startDateText: "التسجيل مفتوح",
    seatsText: null,
    whatsapp: "0559150549",
    phone: null,
    telegram: null,
    facebook: null,
    email: null,
    officialUrl: null,
    accentColor: "violet",
    featured: true,
    published: true,
    likesCount: 0,
    likedByMe: false,
    avgRating: 0,
    ratingsCount: 0,
    myRating: null,
    isStatic: true,
    imageUrl: "/courses/advanced-algebra-seminar.svg",
  },
];

// دورات تجريبية للمعاينة فقط عند عدم وجود دورات منشورة في قاعدة البيانات بعد
export const DEMO_COURSES: CourseCardDTO[] = [
  {
    id: "demo-linear-algebra",
    slug: "demo-linear-algebra",
    title: "تحضير الدكتوراه — الجبر الخطي والاختزال",
    professorName: "د. كريم بن علي",
    professorTitle: "أستاذ محاضر — جامعة هواري بومدين",
    specialty: "الجبر",
    level: "تحضير دكتوراه",
    shortDesc:
      "مراجعة مركزة للفضاءات المتجهة، القيم الذاتية، اختزال جوردان، وحل 15 موضوع دكتوراه سابق.",
    description:
      "دورة تحضيرية مكثفة وموجهة لطلبة الماستر والمقبلين على مسابقات الدكتوراه في الرياضيات. نركز فيها على المنهجية الدقيقة لكتابة البرهان الرياضي، وتقنيات التعامل مع أسئلة الاختزال والفضاءات الإقليدية والهرميتية، مع تصحيح فردي لواجبات أسبوعية من مواضيع مسابقات وطنية سابقة.",
    syllabus: [
      "الفضاءات المتجهة والتطبيقات الخطية والمصفوفات المرافقة",
      "كثيرات الحدود المميزة والدنيا ومبرهنة كايلي-هاميلتون",
      "التقطير، التثليث، واختزال جوردان مع تطبيقات متقدمة",
      "الفضاءات الإقليدية، المؤثرات المتماثلة، والتحليل الطيفي",
      "حصتان تطبيقيتان لحل مواضيع دكتوراه جزائرية (2020–2025)",
    ],
    priceDzd: 4500,
    priceNote: "4,500 دج",
    mode: "online_live",
    durationText: "10 حصص · 20 ساعة",
    scheduleText: "الجمعة والسبت · 20:00",
    startDateText: "انطلاق قريب",
    seatsText: "مقاعد محدودة",
    whatsapp: "0550000000",
    phone: null,
    telegram: null,
    facebook: null,
    email: null,
    officialUrl: null,
    accentColor: "emerald",
    featured: true,
    published: true,
    likesCount: 38,
    likedByMe: false,
    avgRating: 4.9,
    ratingsCount: 14,
    myRating: null,
    isDemo: true,
  },
  {
    id: "demo-functional-analysis",
    slug: "demo-functional-analysis",
    title: "التحليل الدالي وفضاءات باناخ وهيلبرت",
    professorName: "أ.د. سارة منصوري",
    professorTitle: "أستاذة التعليم العالي — جامعة قسنطينة 1",
    specialty: "التحليل الدالي",
    level: "دكتوراه وماستر 2",
    shortDesc:
      "شرح معمّق للمبرهنات الأساسية (هان-باناخ، باناخ-شتاينهاوس، المؤثرات المتراصة) مع تسجيلات عالية الجودة.",
    description:
      "دورة شاملة في التحليل الدالي تجمع بين الفهم النظري العميق والتدريب المكثف على التمارين الكلاسيكية والمتقدمة. يحصل المشترك على تسجيلات كاملة لجميع الحصص، ملخصات PDF منظمة، ومجموعة متابعة يومية للإجابة عن الاستفسارات.",
    syllabus: [
      "الفضاءات المنظمة وفضاءات باناخ والمؤثرات الخطية المستمرة",
      "مبرهنة هان-باناخ والتطبيقات الهندسية والتحليلية",
      "مبرهنة باناخ-شتاينهاوس والتطبيق المفتوح والبيان المغلق",
      "فضاءات هيلبرت، الإسقاط العمودي، ومبرهنة ريس للتمثيل",
      "التقارب الضعيف والمؤثرات المتراصة ونظرية فريدهولم",
    ],
    priceDzd: 5000,
    priceNote: "5,000 دج",
    mode: "recorded",
    durationText: "14 حصة مسجلة + 3 مباشرة",
    scheduleText: "مشاهدة مرنة في أي وقت",
    startDateText: "التسجيل مفتوح",
    seatsText: "متاح الآن",
    whatsapp: "0660000000",
    phone: null,
    telegram: null,
    facebook: null,
    email: null,
    officialUrl: null,
    accentColor: "sky",
    featured: true,
    published: true,
    likesCount: 52,
    likedByMe: false,
    avgRating: 4.8,
    ratingsCount: 21,
    myRating: null,
    isDemo: true,
  },
  {
    id: "demo-pde-sobolev",
    slug: "demo-pde-sobolev",
    title: "المعادلات التفاضلية الجزئية وفضاءات سوبوليف",
    professorName: "د. يوسف قاسمي",
    professorTitle: "أستاذ محاضر — جامعة تلمسان",
    specialty: "المعادلات التفاضلية",
    level: "تحضير دكتوراه",
    shortDesc:
      "من الصياغة الضعيفة ومبرهنة لاكس-ميلغرام إلى المسائل الإهليلجية والقطع المكافئ مع تمارين نموذجية.",
    description:
      "دورة تطبيقية موجهة لتخصصات التحليل الرياضي والمعادلات التفاضلية الجزئية. نغطي فيها فضاءات التوزيعات وسوبوليف، الصياغة التغايرية، إثبات وجود ووحدانية الحلول، وتقنيات التقديرات الأولية المطلوبة في مسابقات الدكتوراه.",
    syllabus: [
      "التوزيعات والاشتقاق بالمعنى الضعيف وفضاءات Lp",
      "فضاءات سوبوليف H1 و H01 ومبرهنات الغمر والتراص",
      "الصياغة الضعيفة ومبرهنة لاكس-ميلغرام وتطبيقاتها",
      "مسائل ديريشلي ونيومان ومسائل التطور الزمني",
    ],
    priceDzd: 4000,
    priceNote: "4,000 دج",
    mode: "hybrid",
    durationText: "8 حصص · 16 ساعة",
    scheduleText: "الثلاثاء والخميس · 19:30",
    startDateText: "دفعة جديدة",
    seatsText: "بقيت 6 مقاعد",
    whatsapp: "0770000000",
    phone: null,
    telegram: null,
    facebook: null,
    email: null,
    officialUrl: null,
    accentColor: "violet",
    featured: false,
    published: true,
    likesCount: 29,
    likedByMe: false,
    avgRating: 4.7,
    ratingsCount: 9,
    myRating: null,
    isDemo: true,
  },
];

// الدورتان المميزتان حقيقيتان، فيجب أن يكون لهما سجل في قاعدة البيانات
// حتى تُحفظ الإعجابات والتقييمات وتبقى بعد إعادة تحميل الصفحة.
// الزرع idempotent بالـslug ولا يمس أي تعديل لاحق من الإدارة (update فارغ).
const globalForCourses = globalThis as unknown as {
  featuredCoursesSeed?: Promise<boolean>;
};

export function ensureFeaturedCoursesSeeded(): Promise<boolean> {
  if (!globalForCourses.featuredCoursesSeed) {
    globalForCourses.featuredCoursesSeed = (async () => {
      try {
        for (const f of FEATURED_COURSES) {
          await prisma.paidCourse.upsert({
            where: { slug: f.slug },
            update: {},
            create: {
              slug: f.slug,
              title: f.title,
              professorName: f.professorName,
              professorTitle: f.professorTitle,
              specialty: f.specialty,
              level: f.level,
              shortDesc: f.shortDesc,
              description: f.description,
              syllabus: f.syllabus,
              priceDzd: f.priceDzd,
              priceNote: f.priceNote,
              mode: f.mode,
              durationText: f.durationText,
              scheduleText: f.scheduleText,
              startDateText: f.startDateText,
              seatsText: f.seatsText,
              whatsapp: f.whatsapp,
              phone: f.phone,
              telegram: f.telegram,
              facebook: f.facebook,
              email: f.email,
              officialUrl: f.officialUrl,
              accentColor: f.accentColor,
              featured: true,
              published: true,
            },
          });
        }
        return true;
      } catch (error) {
        console.error("ensureFeaturedCoursesSeeded failed", error);
        globalForCourses.featuredCoursesSeed = undefined;
        return false;
      }
    })();
  }
  return globalForCourses.featuredCoursesSeed;
}

// يقبل معرّف قاعدة البيانات أو slug دورة مميزة (صفحات فُتحت قبل الزرع)
export async function resolveCourseId(idOrSlug: string): Promise<string | null> {
  if (/^[0-9a-fA-F]{24}$/.test(idOrSlug)) return idOrSlug;
  if (!FEATURED_COURSES.some((f) => f.slug === idOrSlug)) return null;
  await ensureFeaturedCoursesSeeded();
  const course = await prisma.paidCourse.findUnique({
    where: { slug: idOrSlug },
    select: { id: true },
  });
  return course?.id ?? null;
}

export async function listCoursesWithStats(options: {
  userId?: string | null;
  onlyPublished?: boolean;
  limit?: number;
}): Promise<CourseCardDTO[]> {
  const { userId, onlyPublished = true, limit } = options;

  const featuredSeeded = await ensureFeaturedCoursesSeeded();

  const courses = await prisma.paidCourse.findMany({
    where: onlyPublished ? { published: true } : undefined,
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: limit,
    include: {
      likes: { select: { userId: true } },
      ratings: { select: { userId: true, stars: true } },
    },
  });

  const dbCourses = courses.map((c) => {
    const likesCount = c.likes.length;
    const likedByMe = userId ? c.likes.some((l) => l.userId === userId) : false;
    const ratingsCount = c.ratings.length;
    const avgRating =
      ratingsCount > 0
        ? Math.round(
            (c.ratings.reduce((sum, r) => sum + r.stars, 0) / ratingsCount) *
              10,
          ) / 10
        : 0;
    const myRating = userId
      ? (c.ratings.find((r) => r.userId === userId)?.stars ?? null)
      : null;

    return {
      id: c.id,
      slug: c.slug,
      title: c.title,
      professorName: c.professorName,
      professorTitle: c.professorTitle,
      specialty: c.specialty,
      level: c.level,
      shortDesc: c.shortDesc,
      description: c.description,
      syllabus: c.syllabus,
      priceDzd: c.priceDzd,
      priceNote: c.priceNote,
      mode: c.mode,
      durationText: c.durationText,
      scheduleText: c.scheduleText,
      startDateText: c.startDateText,
      seatsText: c.seatsText,
      whatsapp: c.whatsapp,
      phone: c.phone,
      telegram: c.telegram,
      facebook: c.facebook,
      email: c.email,
      officialUrl: c.officialUrl,
      accentColor: c.accentColor,
      featured: c.featured,
      published: c.published,
      likesCount,
      likedByMe,
      avgRating,
      ratingsCount,
      myRating,
      imageUrl:
        c.slug === "تحضير-لمسابقة-الدكتوراه-في-الرياضيات-gjj15"
          ? "/courses/abd-elmalek-khadraoui.svg"
          : (FEATURED_COURSES.find((f) => f.slug === c.slug)?.imageUrl ??
            null),
    };
  });
  // إن نجح الزرع فالدورتان تأتيان من قاعدة البيانات بإعجاباتهما الحقيقية،
  // ولا نعيد النسخة الثابتة (حتى لو أخفاها الأدمن). النسخة الثابتة احتياط
  // فقط عند فشل الزرع حتى لا تفرغ الصفحة.
  const featured =
    onlyPublished && !featuredSeeded
      ? FEATURED_COURSES.filter(
          (f) => !dbCourses.some((c) => c.slug === f.slug),
        )
      : [];
  const featuredOrder = new Map(FEATURED_COURSES.map((f, i) => [f.slug, i]));
  const merged = [...featured, ...dbCourses].sort((a, b) => {
    const ai = featuredOrder.get(a.slug);
    const bi = featuredOrder.get(b.slug);
    if (ai !== undefined && bi !== undefined) return ai - bi;
    if (ai !== undefined) return -1;
    if (bi !== undefined) return 1;
    return 0;
  });
  return limit ? merged.slice(0, Math.max(limit, featured.length)) : merged;
}
