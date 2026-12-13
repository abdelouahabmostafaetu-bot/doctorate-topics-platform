import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { STATIC_LECTURE_UNIVERSITIES } from "@/lib/static-lectures";

export const dynamic = "force-dynamic";

const TYPE_LABEL: Record<string, string> = {
  cours: "درس",
  td: "أعمال موجهة",
  tp: "أعمال تطبيقية",
  resume: "ملخص",
  book: "كتاب",
  exam: "امتحان",
  other: "رابط مفيد",
};

async function getModule(slug: string, specialtySlug: string, moduleSlug: string) {
  const university = await prisma.university.findUnique({ where: { slug } });
  if (!university) {
    const su = STATIC_LECTURE_UNIVERSITIES.find((x) => x.slug === slug);
    const ss = su?.specialties.find((x) => x.slug === specialtySlug);
    const sm = ss?.modules.find((x) => x.slug === moduleSlug);
    if (!su || !ss || !sm) return null;
    return {
      university: { nameAr: su.nameAr },
      specialty: { name: ss.name, level: ss.level },
      module: {
        name: sm.name,
        semester: sm.semester,
        resources: sm.files.map((f, i) => ({
          id: String(i),
          title: f.title,
          type: f.type,
          folderPath: "",
          fileUrl: f.url,
        })),
      },
    };
  }
  const specialty = await prisma.lectureSpecialty.findFirst({
    where: {
      universityId: university.id,
      slug: specialtySlug,
      level: { in: ["M1", "M2"] },
    },
  });
  if (!specialty) return null;
  const module_ = await prisma.module.findFirst({
    where: {
      universityId: university.id,
      lectureSpecialtyId: specialty.id,
      slug: moduleSlug,
      level: { in: ["M1", "M2"] },
    },
    include: {
      resources: { orderBy: [{ type: "asc" }, { title: "asc" }] },
    },
  });
  if (!module_) return null;
  return { university, specialty, module: module_ };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; specialty: string; module: string }>;
}) {
  const { slug, specialty, module: moduleSlug } = await params;
  const data = await getModule(slug, specialty, moduleSlug);
  if (!data) return {};
  return {
    title: `${data.module.name} — ${data.university.nameAr} — DocMath DZ`,
    description: `دروس وملفات وروابط مقياس ${data.module.name} في تخصص ${data.specialty.name} ب${data.university.nameAr}.`,
    alternates: {
      canonical: `https://docmathdz.dev/lectures/${slug}/${specialty}/${moduleSlug}`,
    },
  };
}

// صفحة مقياس — ملفاته وروابطه وكل ما هو مفيد فيه
export default async function ModuleLecturesPage({
  params,
}: {
  params: Promise<{ slug: string; specialty: string; module: string }>;
}) {
  const { slug, specialty: specialtySlug, module: moduleSlug } = await params;
  const data = await getModule(slug, specialtySlug, moduleSlug);
  if (!data) notFound();
  const { university, specialty, module: module_ } = data;

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <Link
        href={`/lectures/${slug}/${specialtySlug}`}
        className="text-[11px] text-muted-foreground transition-colors hover:text-primary"
      >
        ← {specialty.name}
      </Link>

      <header className="mt-6">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {module_.name}
        </h1>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {university.nameAr} · {specialty.name} ·{" "}
          {specialty.level === "M1" ? "ماستر 1" : "ماستر 2"} · السداسي{" "}
          {module_.semester}
        </p>
      </header>

      {module_.resources.length > 0 ? (
        <ul className="mt-10 divide-y divide-border/40">
          {module_.resources.map((r) => (
            <li key={r.id}>
              <a
                href={r.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-baseline justify-between gap-4 py-3.5"
              >
                <span className="min-w-0 text-[13px] font-medium text-foreground transition-colors group-hover:text-primary">
                  {r.title}
                  {r.folderPath ? (
                    <span className="block text-[10px] font-normal text-muted-foreground/80">
                      {r.folderPath}
                    </span>
                  ) : null}
                </span>
                <span className="shrink-0 text-[10px] text-muted-foreground/80">
                  {TYPE_LABEL[r.type] ?? r.type}
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-14 text-center text-[11px] text-muted-foreground">
          لا ملفات مضافة لهذا المقياس بعد
        </p>
      )}
    </main>
  );
}
