import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import { TopicForm } from "@/components/admin/topic-form";
import type { EditorProblem } from "@/components/admin/problems-editor";
import {
  updateTopicFullAction,
  uploadTopicFileAction,
  deleteTopicFileAction,
  deleteTopicAction,
} from "../actions";

export const dynamic = "force-dynamic";
type TopicFileInfo = { url: string; fileName: string; sizeBytes: number };

function isDeadLegacyBlobUrl(url: string): boolean {
  return url.toLowerCase().includes(".blob.core.windows.net");
}

function FileSlot({
  label,
  kind,
  file,
  topicId,
}: {
  label: string;
  kind: "exam_pdf" | "solution_pdf";
  file?: TopicFileInfo;
  topicId: string;
}) {
  const isDead = file ? isDeadLegacyBlobUrl(file.url) : false;

  return (
    <div className="rounded-md border p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm font-medium">{label}</div>
        <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">
          Cloudflare R2
        </span>
      </div>
      {file ? (
        <div className="mt-2 flex items-center justify-between gap-2 text-sm">
          {isDead ? (
            <span
              className="truncate text-xs text-amber-600 dark:text-amber-400"
              dir="ltr"
              title="رابط قديم متوقف — ارفع نسخة جديدة لاستبداله"
            >
              ⚠️ {file.fileName} (رابط قديم متوقف)
            </span>
          ) : (
            <a
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              className="truncate text-primary hover:underline"
              dir="ltr"
            >
              {file.fileName}
            </a>
          )}
          <ConfirmActionButton
            action={deleteTopicFileAction.bind(null, topicId, kind)}
            confirmText="حذف هذا الملف؟"
            label="حذف"
          />
        </div>
      ) : (
        <p className="mt-2 text-xs text-muted-foreground">لا يوجد ملف مرفوع</p>
      )}
      <form action={uploadTopicFileAction} className="mt-3 flex flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={topicId} />
        <input type="hidden" name="kind" value={kind} />
        <input
          type="file"
          name="file"
          accept="application/pdf"
          required
          className="min-w-0 flex-1 text-xs file:ml-2 file:rounded-md file:border file:bg-secondary file:px-2.5 file:py-1 file:text-xs file:font-medium"
        />
        <button
          type="submit"
          className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90"
        >
          {file ? "استبدال" : "رفع"}
        </button>
      </form>
    </div>
  );
}

export default async function AdminTopicEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [topic, universitiesRaw, specialtiesRaw] = await Promise.all([
    prisma.topic.findUnique({
      where: { id },
      include: { university: true, specialty: true },
    }),
    prisma.university.findMany({ orderBy: { name: "asc" } }),
    prisma.specialty.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!topic) notFound();

  const universities = universitiesRaw.map((u) => ({
    id: u.id,
    name: u.name,
    nameAr: u.nameAr,
  }));
  const specialties = specialtiesRaw.map((s) => ({
    id: s.id,
    name: s.name,
    nameAr: s.nameAr,
  }));
  const initialProblems: EditorProblem[] = topic.problems.map((p) => ({
    problemNumber: p.problemNumber,
    title: p.title,
    difficulty: (["easy", "medium", "hard"] as const).includes(
      p.difficulty as "easy" | "medium" | "hard",
    )
      ? (p.difficulty as "easy" | "medium" | "hard")
      : "medium",
    tags: p.tags.join(", "),
    statement: p.statement,
    solution: p.solution ?? "",
    remark: p.remark ?? null,
  }));
  const examFile = topic.files.find((f) => f.kind === "exam_pdf");
  const solutionFile = topic.files.find((f) => f.kind === "solution_pdf");

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">تعديل: {topic.title}</h2>
        <Link
          href="/admin/topics"
          className="text-sm text-muted-foreground hover:text-primary"
        >
          ← رجوع للقائمة
        </Link>
      </div>
      <p className="text-sm text-muted-foreground">
        {topic.university.nameAr} · {topic.specialty.nameAr} · {topic.year} ·{" "}
        {topic.problems.length} تمرين
      </p>
      <TopicForm
        action={updateTopicFullAction}
        universities={universities}
        specialties={specialties}
        initial={{
          id: topic.id,
          title: topic.title,
          universityId: topic.universityId,
          specialtyId: topic.specialtyId,
          year: topic.year,
          examType: topic.examType as "general" | "specialty",
          examNumber: topic.examNumber,
          coefficient: topic.coefficient,
          durationMinutes: topic.durationMinutes,
          status: topic.status,
          source: topic.source ?? "",
          problems: initialProblems,
        }}
        submitLabel="حفظ التعديلات"
      />
      <div className="rounded-lg border bg-card p-5">
        <h3 className="font-semibold">ملفات الاختبار والحلول (PDF)</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          تُرفع ملفات PDF مباشرة إلى تخزين المنصة (Cloudflare R2).
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <FileSlot
            label="ملف الموضوع"
            kind="exam_pdf"
            file={examFile}
            topicId={topic.id}
          />
          <FileSlot
            label="ملف الحل"
            kind="solution_pdf"
            file={solutionFile}
            topicId={topic.id}
          />
        </div>
      </div>
      <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-5">
        <h3 className="font-semibold text-destructive">منطقة الخطر</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          حذف الموضوع نهائي ولا يمكن التراجع عنه.
        </p>
        <div className="mt-3">
          <ConfirmActionButton
            action={deleteTopicAction.bind(null, topic.id)}
            confirmText={`حذف "${topic.title}" نهائيًا؟`}
            label="حذف الموضوع"
            redirectTo="/admin/topics"
            className="rounded-md border border-destructive px-4 py-1.5 text-sm text-destructive transition hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50"
          />
        </div>
      </div>
    </div>
  );
}
