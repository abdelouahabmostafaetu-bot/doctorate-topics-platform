import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getDzNewsById } from "@/lib/dz-news/harvest";
import { SOURCE_WILAYA } from "@/lib/dz-news/sources";
import { WILAYA_MAP } from "@/lib/dz-news/wilayas";
import {
  MATH_SPECIALTY_CATALOG,
  daysUntil,
  effectiveExpiry,
  isAnnouncementExpired,
} from "@/lib/dz-news/extract-details";
import { DzNewsAdminActions } from "@/components/dz-news-admin-actions";

export const dynamic = "force-dynamic";

function pdfDisplayName(url: string, idx: number): string {
  try {
    const raw = decodeURIComponent(new URL(url).pathname.split("/").pop() || "");
    const clean = raw.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim();
    return clean.length > 3 ? clean : `ملف الإعلان الرسمي (${idx + 1})`;
  } catch {
    return `ملف الإعلان الرسمي (${idx + 1})`;
  }
}

export default async function DzNewsDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await getDzNewsById(id);
  if (!item) notFound();

  const session = await auth().catch(() => null);
  const role = session?.user?.role;
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";

  const wCode = item.wilaya || SOURCE_WILAYA[item.sourceId] || "00";
  const wLabel = WILAYA_MAP[wCode] || "";
  const exp = effectiveExpiry(item);
  const left = daysUntil(exp);
  const expired = isAnnouncementExpired(item);
  const closing = !expired && left !== null && left <= 7;

  const matchedCatalog = (item.specialties ?? [])
    .map((k) => MATH_SPECIALTY_CATALOG.find((c) => c.key === k))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const pdfs = [...new Set([...(item.pdfUrls ?? []), ...(/\.pdf(?:\?|$)/i.test(item.sourceUrl) ? [item.sourceUrl] : [])])];
  const usesProgres = Boolean(item.registrationUrl && /progres|webdoctorat/i.test(item.registrationUrl));

  // Fetch suggested past revision topics matching the announcement's mathematics specialties
  let suggestedTopics: Array<{
    slug: string;
    title: string;
    year: number;
    examType: string;
    university: { name: string; nameAr: string | null };
    specialty: { name: string; nameAr: string | null };
  }> = [];

  try {
    const allSpecs = await prisma.specialty.findMany({ select: { id: true, name: true, nameAr: true } });
    const matchedSpecIds = allSpecs
      .filter((sp) => matchedCatalog.some((c) => c.dbMatch.test(`${sp.name} ${sp.nameAr ?? ""}`)))
      .map((sp) => sp.id);

    suggestedTopics = await prisma.topic.findMany({
      where: {
        status: "published",
        ...(matchedSpecIds.length ? { specialtyId: { in: matchedSpecIds } } : {}),
      },
      orderBy: [{ year: "desc" }, { createdAt: "desc" }],
      take: 8,
      select: {
        slug: true,
        title: true,
        year: true,
        examType: true,
        university: { select: { name: true, nameAr: true } },
        specialty: { select: { name: true, nameAr: true } },
      },
    });

    // If specialty filter returned fewer than 4 topics, top up with recent published math exams
    if (suggestedTopics.length < 4) {
      const existingSlugs = new Set(suggestedTopics.map((t) => t.slug));
      const extra = await prisma.topic.findMany({
        where: { status: "published" },
        orderBy: [{ year: "desc" }, { createdAt: "desc" }],
        take: 8,
        select: {
          slug: true,
          title: true,
          year: true,
          examType: true,
          university: { select: { name: true, nameAr: true } },
          specialty: { select: { name: true, nameAr: true } },
        },
      });
      for (const t of extra) {
        if (!existingSlugs.has(t.slug) && suggestedTopics.length < 6) {
          suggestedTopics.push(t);
          existingSlugs.add(t.slug);
        }
      }
    }
  } catch {}

  const searchQuery = matchedCatalog[0]?.labelAr.split(" ")[0] || "رياضيات";

  return (
    <main dir="rtl" lang="ar" className="min-h-screen bg-[#f8fafc] px-5 py-8 dark:bg-background sm:px-8 sm:py-12">
      <article className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-3">
          <Link href="/dz-news" className="text-xs text-muted-foreground transition hover:text-primary">
            ← كل إعلانات الدكتوراه
          </Link>
          {wLabel && <span className="text-[11px] text-muted-foreground">{wLabel}</span>}
        </div>

        <header className="mt-5 border-b border-slate-200 pb-6 dark:border-border">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-bold">
            {expired ? (
              <span className="inline-flex items-center gap-1 text-destructive">
                <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
                انتهى وقت التسجيل
              </span>
            ) : closing ? (
              <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
                <span className="h-1.5 w-1.5 rounded-full bg-red-600 animate-pulse" />
                قارب على الانتهاء
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                إعلان مفتوح / ساري المفعول
              </span>
            )}
            <span className="text-muted-foreground">· {item.university}</span>
            {item.official === false && <span className="text-amber-600 dark:text-amber-400">· مصدر غير رسمي</span>}
          </p>

          <h1 className="mt-3 text-xl font-bold leading-relaxed sm:text-2xl">{item.title}</h1>

          {matchedCatalog.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {matchedCatalog.map((sp) => (
                <span key={sp.key} className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                  {sp.labelAr}
                </span>
              ))}
            </div>
          )}

          {/* التواريخ الأساسية للمسابقة والتسجيل */}
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-xs sm:grid-cols-4">
            <div>
              <dt className="text-[10px] text-muted-foreground">تاريخ النشر</dt>
              <dd className="mt-0.5 font-semibold">{item.publishedAt || "—"}</dd>
            </div>
            <div>
              <dt className="text-[10px] text-muted-foreground">بداية التسجيل</dt>
              <dd className="mt-0.5 font-semibold">{item.registrationStart || "انظر الإعلان الرسمي"}</dd>
            </div>
            <div>
              <dt className="text-[10px] text-muted-foreground">آخر أجل للتسجيل</dt>
              <dd className={`mt-0.5 font-semibold ${expired ? "text-muted-foreground line-through" : closing ? "text-red-600 dark:text-red-400" : ""}`}>
                {item.deadline || item.registrationEnd || "انظر الإعلان الرسمي"}
              </dd>
              {!expired && left !== null && left >= 0 && (
                <dd className="text-[10px] text-red-600 dark:text-red-400">باقي {left} يوم</dd>
              )}
            </div>
            <div>
              <dt className="text-[10px] text-muted-foreground">تاريخ إجراء المسابقة</dt>
              <dd className="mt-0.5 font-semibold">{item.examDate || "يُحدّد في الرزنامة"}</dd>
            </div>
          </dl>
        </header>

        <div className="mt-7 space-y-7">
          {/* 1. تفاصيل التخصصات والمقاعد ومواد المسابقة في الرياضيات */}
          {item.mathProgram && item.mathProgram.length > 0 && (
            <section>
              <h2 className="text-sm font-bold">التخصصات المفتوحة ومواد المسابقة في الرياضيات</h2>
              <div className="mt-3 space-y-4">
                {item.mathProgram.map((prog, i) => (
                  <div key={i} className="rounded-xl border border-border bg-background p-4 text-xs leading-7">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-bold text-primary">{prog.specialty}</h3>
                      <span className="rounded-full bg-red-500/10 px-2.5 py-0.5 text-[11px] font-bold text-red-600 dark:text-red-400">
                        {prog.seats} مقاعد بيداغوجية
                      </span>
                    </div>
                    <p className="mt-1 text-muted-foreground">
                      {[prog.faculty, prog.department, `الميدان: ${prog.field}`, `الشعبة: ${prog.branch}`].filter(Boolean).join(" · ")}
                    </p>
                    {prog.chair && (
                      <p className="mt-1 text-muted-foreground">
                        مسؤول لجنة التكوين في الدكتوراه: <strong className="text-foreground">{prog.chair}</strong>
                      </p>
                    )}
                    {prog.exams && prog.exams.length > 0 && (
                      <div className="mt-3 space-y-2 border-t border-border pt-3">
                        <p className="text-[11px] font-bold text-foreground">مواد الاختبار الكتابي:</p>
                        {prog.exams.map((ex, j) => (
                          <div key={j} className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-muted/40 px-3 py-2">
                            <div>
                              <span className="font-semibold text-foreground">{ex.label}: </span>
                              <span dir="ltr" className="inline-block font-medium">{ex.subject}</span>
                            </div>
                            <span className="text-[11px] text-muted-foreground">
                              المعامل {ex.coef} · المدة {ex.duration}{ex.time ? ` · ${ex.time}` : ""}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 2. الرزنامة الزمنية الرسمية */}
          {item.timeline && item.timeline.length > 0 && (
            <section>
              <h2 className="text-sm font-bold">الرزنامة الرسمية للمسابقة</h2>
              <ol className="mt-3 divide-y rounded-xl border border-border bg-background text-xs">
                {item.timeline.map((step, i) => (
                  <li key={i} className="flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-baseline sm:gap-4">
                    <span className="shrink-0 font-bold text-primary sm:w-48">{step.date}</span>
                    <span className="leading-6 text-slate-800 dark:text-slate-100">{step.step}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* 3. شروط الترشح */}
          {item.eligibility && item.eligibility.length > 0 && (
            <section>
              <h2 className="text-sm font-bold">شروط الترشح</h2>
              <ul className="mt-2.5 list-disc space-y-1.5 ps-5 text-sm leading-7 text-slate-800 dark:text-slate-100">
                {item.eligibility.map((el, i) => <li key={i}>{el}</li>)}
              </ul>
            </section>
          )}

          {/* 4. معلومات وخطوات التسجيل */}
          <section>
            <h2 className="text-sm font-bold">معلومات وخطوات التسجيل</h2>
            <ul className="mt-2.5 list-disc space-y-1.5 ps-5 text-sm leading-7 text-slate-800 dark:text-slate-100">
              {usesProgres ? (
                <>
                  <li>يتم إيداع الترشح إلكترونيًا وحصريًا عبر الأرضية الرقمية الوطنية <strong>PROGRES (WebDoctorat)</strong> بصيغة «صفر ورق».</li>
                  <li>راجع ملف الـ PDF الرسمي أدناه للتأكد من الشُعب والتخصصات المقبولة والمواد الممتحن فيها.</li>
                  <li>تابع قائمة المترشحين المقبولين ومواعيد الطعون وتأكيد المشاركة على نفس الأرضية وموقع الجامعة.</li>
                </>
              ) : (
                <>
                  <li>اطّلع على ملف الإعلان الرسمي (PDF) أو صفحة الجامعة لمعرفة شروط الترشح، عدد المقاعد البيداغوجية، والرزنامة الدقيقة.</li>
                  <li>في مسابقات الدكتوراه الوطنية في الجزائر يتم التسجيل عادةً عبر منصة <strong>PROGRES</strong> ما لم يذكر الإعلان منصة خاصة بالجامعة.</li>
                </>
              )}
              {(item.notes ?? []).map((note, i) => <li key={`n-${i}`}>{note}</li>)}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              {item.registrationUrl && (
                <a
                  href={item.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-5 py-2 text-xs font-bold text-white transition hover:bg-red-700"
                >
                  بوابة التسجيل الرسمية (PROGRES) ↗
                </a>
              )}
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground transition hover:opacity-90"
              >
                المرجع الرسمي للإعلان ↗
              </a>
            </div>
          </section>

          {/* 5. ملفات PDF الرسمية المرفقة */}
          {pdfs.length > 0 && (
            <section>
              <h2 className="text-sm font-bold">ملفات PDF الرسمية المرفقة ({pdfs.length})</h2>
              <ul className="mt-2.5 space-y-2">
                {pdfs.map((pdf, idx) => (
                  <li key={pdf}>
                    <a
                      href={pdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3.5 py-2.5 text-xs transition hover:border-primary hover:text-primary"
                    >
                      <span className="truncate font-medium">📄 {pdfDisplayName(pdf, idx)}</span>
                      <span className="shrink-0 text-[11px] text-primary">فتح PDF ↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 6. مقتطف من نص الإعلان (يظهر للمنشورات الآلية بدون صياغة تحريرية كاملة) */}
          {item.summaryText && !item.editorial && (
            <section>
              <h2 className="text-sm font-bold">مقتطف من محتوى الإعلان</h2>
              <p className="mt-2 whitespace-pre-line rounded-lg border border-border bg-background p-4 text-xs leading-7 text-slate-700 dark:text-slate-200">
                {item.summaryText}
              </p>
            </section>
          )}

          {/* 4. مواضيع سابقة مقترحة للمراجعة حسب تخصص المسابقة */}
          {suggestedTopics.length > 0 && (
            <section className="border-t border-slate-200 pt-6 dark:border-border">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-sm font-bold">مواضيع سابقة مقترحة للمراجعة</h2>
                <Link href={`/search?q=${encodeURIComponent(searchQuery)}`} className="text-xs text-primary hover:underline">
                  تصفّح كل المواضيع ←
                </Link>
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                مواضيع مسابقات دكتوراه سابقة مقترحة تلقائيًا بناءً على تخصصات الرياضيات الواردة في هذا الإعلان:
              </p>
              <div className="mt-3 divide-y rounded-xl border border-border bg-background">
                {suggestedTopics.map((t) => (
                  <Link
                    key={t.slug}
                    href={`/topics/${t.slug}`}
                    className="group flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-muted/40"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium group-hover:text-primary">{t.title}</p>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {t.university.nameAr || t.university.name} · {t.specialty.nameAr || t.specialty.name}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                      {t.year}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* أدوات الأدمن فقط */}
          {isAdmin && (
            <div className="border-t border-border pt-4">
              <DzNewsAdminActions sourceUrl={item.sourceUrl} closed={!!item.closed} />
            </div>
          )}
        </div>
      </article>
    </main>
  );
}
