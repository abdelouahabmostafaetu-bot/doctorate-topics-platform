import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const TYPE_LABEL: Record<string, string> = {
  cours: "درس",
  td: "أعمال موجهة",
  tp: "أعمال تطبيقية",
  resume: "ملخص",
  book: "كتاب",
  exam: "امتحان",
  other: "ملف",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const university = await prisma.university.findUnique({ where: { slug } });
  if (!university) return {};
  return {
    title: `دروس ماستر ${university.nameAr} — DocMath DZ`,
    description: `محاضرات ودروس ماستر الرياضيات في ${university.nameAr} مصنفة حسب التخصص والمقياس.`,
    alternates: { canonical: `https://docmathdz.dev/lectures/${slug}` },
  };
}

// صفحة جامعة داخل قسم المحاضرات — تخصصات الماستر ومقاييسها وملفاتها
export default async function UniversityLecturesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const university = await prisma.university.findUnique({
    where: { slug },
    include: {
      lectureSpecialties: {
        where: { level: { in: ["M1", "M2"] } },
        orderBy: [{ level: "asc" }, { name: "asc" }],
        include: {
          modules: {
            where: { level: { in: ["M1", "M2"] } },
            orderBy: [{ semester: "asc" }, { name: "asc" }],
            include: {
              resources: { orderBy: [{ type: "asc" }, { title: "asc" }] },
            },
          },
        },
      },
    },
  });
  if (!university) notFound();

  const specialties = university.lectureSpecialties.filter(
    (s) => s.modules.length > 0,
  );

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <Link
        href="/lectures"
        className="text-[11px] text-muted-foreground transition-colors hover:text-primary"
      >
        ← كل الجامعات
      </Link>

      <header className="mt-6 flex items-center gap-4">
        {university.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={university.logoUrl}
            alt={university.nameAr}
            className="h-16 w-16 shrink-0 rounded-xl object-contain"
          />
        ) : (
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xl font-semibold text-primary">
            {university.nameAr.slice(0, 1)}
          </span>
        )}
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {university.nameAr}
          </h1>
          <p className="mt-1 text-[11px] text-muted-foreground">
            محاضرات ودروس الماستر
            {university.city ? ` · ${university.city}` : ""}
          </p>
        </div>
      </header>

      {specialties.length > 0 ? (
        specialties.map((s) => (
          <section key={s.id} className="mt-10">
            <h2 className="text-sm font-semibold text-foreground">
              {s.name}
              <span className="mr-2 text-[10px] font-normal text-muted-foreground">
                {s.level === "M1" ? "ماستر 1" : "ماستر 2"}
              </span>
            </h2>
            <div className="mt-4 space-y-5">
              {s.modules.map((m) => (
                <div key={m.id}>
                  <h3 className="text-[13px] font-medium text-foreground">
                    {m.name}
                    <span className="mr-2 text-[10px] font-normal text-muted-foreground">
                      السداسي {m.semester}
                    </span>
                  </h3>
                  {m.resources.length > 0 ? (
                    <ul className="mt-2 divide-y divide-border/40">
                      {m.resources.map((r) => (
                        <li key={r.id}>
                          <a
                            href={r.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-baseline justify-between gap-4 py-2.5"
                          >
                            <span className="min-w-0 truncate text-[12px] text-foreground transition-colors group-hover:text-primary">
                              {r.title}
                            </span>
                            <span className="shrink-0 text-[10px] text-muted-foreground/80">
                              {TYPE_LABEL[r.type] ?? r.type}
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      لا ملفات بعد
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))
      ) : (
        <p className="mt-14 text-center text-[11px] text-muted-foreground">
          لا دروس ماستر مضافة لهذه الجامعة بعد
        </p>
      )}
    </main>
  );
}
