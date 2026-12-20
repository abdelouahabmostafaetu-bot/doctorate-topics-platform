import type { Metadata } from "next";

// معاينة خاصة بالأدمين فقط — محمية بتخطيط /admin (ADMIN / SUPER_ADMIN)،
// غير مرتبطة من الصفحة الرئيسية ولا القائمة، ولا تدخل السايت ماب.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "الدورات المدفوعة — معاينة الأدمين",
  robots: { index: false, follow: false },
};

// بيانات مثال فقط لمعاينة التصميم قبل الإطلاق — ليست دورات حقيقية.
const exampleCourses = [
  {
    title: "تحضير مسابقة الدكتوراه — الجبر الخطي",
    teacher: "الأستاذ: مثال",
    description:
      "حصص مباشرة + تمارين محلولة من مواضيع المسابقات السابقة، مع متابعة فردية حتى يوم المسابقة.",
    details:
      "شرح الدورة (مثال): مراجعة شاملة للفضاءات المتجهة والتطبيقات الخطية والقيم الذاتية والقطرة، بحل مواضيع دكتوراه جزائرية سابقة خطوة بخطوة. السعر ومواعيد الحصص يحددها الأستاذ، والدفع والتواصل مباشرة معه عبر رابطه الرسمي.",
    price: "السعر يحدده الأستاذ",
  },
  {
    title: "التحليل الحقيقي — مراجعة شاملة",
    teacher: "الأستاذة: مثال",
    description:
      "دروس مسجلة + متابعة، من المتتاليات والدوال إلى التكامل، بأسلوب مبسط وتمارين متدرجة.",
    details:
      "شرح الدورة (مثال): دروس مسجلة يمكن مشاهدتها في أي وقت، مع حصص أسئلة مباشرة وتصحيح تمارين. السعر وطريقة الاشتراك تحددها الأستاذة، والدفع والتواصل مباشرة معها عبر رابطها الرسمي.",
    price: "السعر يحدده الأستاذ",
  },
];

export default function CoursesPreviewPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <p className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 px-3 py-1.5 text-xs text-amber-400">
        🔒 معاينة خاصة بالأدمين — لا تظهر للزوار بعد
      </p>

      {/* قسم الدورات المدفوعة كما سيظهر في الصفحة الرئيسية عند الإطلاق */}
      <section
        aria-labelledby="paid-courses-heading"
        className="mt-6 rounded-lg border bg-card p-5 text-card-foreground shadow-sm sm:p-7"
      >
        <p className="text-[11px] font-medium tracking-[0.18em] text-primary/80">
          📚 دورات مدفوعة
        </p>
        <h1
          id="paid-courses-heading"
          className="mt-1.5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
        >
          دورات يقدمها أساتذة الرياضيات
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
          دورات تحضيرية لمسابقات الدكتوراه والماستر، يقدمها أساتذة مختصون.
          اطّلع على شرح كل دورة وراسل الأستاذ مباشرة عبر رابطه الرسمي.
        </p>
        <span className="mt-5 block h-px w-16 bg-gradient-to-l from-transparent via-primary/40 to-transparent" />

        <div className="mt-6 grid gap-4">
          {exampleCourses.map((course) => (
            <article
              key={course.title}
              className="rounded-lg border bg-background/40 p-4 transition-colors hover:border-primary/50 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  {course.title}
                </h2>
                <span className="shrink-0 rounded-full border px-2.5 py-1 text-[11px] text-muted-foreground">
                  مثال
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {course.teacher} · {course.price}
              </p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                {course.description}
              </p>

              <details className="group mt-3">
                <summary className="inline-flex min-h-[44px] cursor-pointer list-none items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/15 [&::-webkit-details-marker]:hidden">
                  شرح الدورة
                </summary>
                <p className="mt-3 rounded-lg border bg-card p-4 text-sm leading-7 text-muted-foreground">
                  {course.details}
                </p>
              </details>

              <div className="mt-3">
                <span
                  aria-disabled="true"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-blue-400/50 px-5 py-2.5 text-sm font-medium text-blue-400 opacity-70"
                  title="رابط الأستاذ الرسمي يضاف عند اعتماد الدورة"
                >
                  مراسلة الأستاذ
                </span>
                <span className="mr-2 text-[11px] text-muted-foreground">
                  الرابط الرسمي يضاف عند اعتماد الدورة
                </span>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-7 border-t border-dashed pt-6 text-center">
          <p className="text-sm text-foreground">
            أنت أستاذ وتقدم دورة مدفوعة؟
          </p>
          <a
            href="#apply"
            className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/15"
          >
            طلب تقديم دورة
          </a>
          <p className="mt-3 text-xs leading-6 text-muted-foreground">
            يُدرس الطلب قبل النشر، والتواصل والدفع مباشرة مع الأستاذ
          </p>
        </div>
      </section>

      {/* نموذج طلب التقديم — معاينة شكلية، لا يُرسل شيئًا بعد */}
      <section
        id="apply"
        aria-labelledby="apply-heading"
        className="mt-6 rounded-lg border bg-card p-5 text-card-foreground shadow-sm sm:p-7"
      >
        <h2
          id="apply-heading"
          className="text-lg font-semibold tracking-tight text-foreground"
        >
          طلب تقديم دورة
        </h2>
        <p className="mt-1 text-xs leading-6 text-muted-foreground">
          معاينة للنموذج كما سيراه الأستاذ عند الإطلاق — الحقول معطلة الآن
          ولا يُرسل أي طلب.
        </p>

        <form className="mt-5 grid gap-4" aria-disabled="true">
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-foreground">اسم الأستاذ</span>
            <input
              disabled
              placeholder="مثال: الأستاذ فلان"
              className="min-h-[44px] rounded-md border border-input bg-background px-3 py-2 text-sm text-muted-foreground placeholder:text-muted-foreground/60"
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-foreground">عنوان الدورة</span>
            <input
              disabled
              placeholder="مثال: تحضير مسابقة الدكتوراه — الجبر"
              className="min-h-[44px] rounded-md border border-input bg-background px-3 py-2 text-sm text-muted-foreground placeholder:text-muted-foreground/60"
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-foreground">شرح الدورة</span>
            <textarea
              disabled
              rows={4}
              placeholder="ماذا سيتعلم الطالب؟ عدد الحصص، الطريقة (مباشرة/مسجلة)، المستوى المستهدف…"
              className="rounded-md border border-input bg-background px-3 py-2 text-sm leading-7 text-muted-foreground placeholder:text-muted-foreground/60"
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-foreground">
              رابط المراسلة الرسمي
            </span>
            <input
              disabled
              dir="ltr"
              placeholder="https://…"
              className="min-h-[44px] rounded-md border border-input bg-background px-3 py-2 text-left text-sm text-muted-foreground placeholder:text-muted-foreground/60"
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-foreground">السعر (اختياري)</span>
            <input
              disabled
              placeholder="مثال: يحدد عند المراسلة"
              className="min-h-[44px] rounded-md border border-input bg-background px-3 py-2 text-sm text-muted-foreground placeholder:text-muted-foreground/60"
            />
          </label>
          <button
            type="button"
            disabled
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground opacity-60"
          >
            إرسال الطلب (معاينة)
          </button>
          <p className="text-center text-xs leading-6 text-muted-foreground">
            يُدرس الطلب قبل النشر، والتواصل والدفع مباشرة مع الأستاذ
          </p>
        </form>
      </section>
    </div>
  );
}
