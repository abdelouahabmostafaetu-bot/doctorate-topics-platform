"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  backtest,
  buildReviewStats,
  buildYearStats,
  examTags,
  outlookScores,
  topicLinks,
  topicTrend,
  BACKTEST_K,
  MIN_TAGGED_EXAMS,
  type ReviewExam,
  type ReviewTopic,
  type Trend,
} from "@/lib/review-stats";

const MAP_TOPICS = 10;
const typeLabel = { general: "مسابقة عامة", specialty: "مسابقة تخصص" } as const;
const trendLabel: Record<Trend, string> = {
  up: "↗ صاعد",
  down: "↘ متراجع",
  stable: "→ مستقر",
  absent: "○ غائب مؤخرًا",
  unknown: "",
};
const tabs = [
  ["outlook", "الاستشراف"],
  ["heatmap", "عبر السنوات"],
  ["network", "العلاقات"],
  ["exams", "الامتحانات"],
] as const;
type Tab = (typeof tabs)[number][0];

const pill = (active: boolean) =>
  `shrink-0 rounded-full border px-3 py-1 text-[11px] transition ${
    active
      ? "border-primary bg-primary font-semibold text-primary-foreground"
      : "text-muted-foreground hover:border-primary hover:text-primary"
  }`;
const note = "mt-3 text-[11px] leading-5 text-muted-foreground";

function examName(exam: ReviewExam) {
  return exam.examNumber != null
    ? `موضوع ${String(exam.examNumber).padStart(2, "0")}`
    : "موضوع الامتحان";
}

function ExamLinks({ exams }: { exams: ReviewExam[] }) {
  return (
    <ul className="mt-1 divide-y">
      {exams.map((exam) => (
        <li key={exam.slug}>
          <Link href={`/topics/${exam.slug}`} className="group block py-2 text-xs">
            <span className="flex items-center gap-3">
              <span className="w-11 shrink-0 text-center font-bold text-primary">{exam.year}</span>
              <span className="min-w-0 flex-1 transition group-hover:text-primary">
                {typeLabel[exam.examType]} · {exam.specialtyName} · {examName(exam)}
              </span>
              <span className="shrink-0 text-muted-foreground group-hover:text-primary">←</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Outlook({ exams }: { exams: ReviewExam[] }) {
  const stats = useMemo(() => buildReviewStats(exams), [exams]);
  const test = useMemo(() => backtest(exams), [exams]);
  const scores = useMemo(() => outlookScores(exams), [exams]);
  const ranked = [...stats.topics]
    .filter((topic) => topic.exams.length >= 2)
    .sort((a, b) => (scores.get(b.key) ?? 0) - (scores.get(a.key) ?? 0))
    .slice(0, 8);

  if (ranked.length === 0) {
    return <p className={note}>لم يتكرر أي موضوع في أكثر من امتحان.</p>;
  }

  return (
    <>
      <div className="rounded-lg border bg-card p-3">
        <p className="text-xs font-bold">🧪 ما مدى دقة هذا الاستشراف؟</p>
        {test ? (
          <>
            <p className="mt-1 text-xs leading-6">
              عند تجربته على {test.exams} امتحانًا من سنوات {test.years.join("، ")} باستعمال ما سبقها فقط،
              ظهر في الامتحان الواحد <b className="text-primary">{test.model}%</b> في المتوسط من المواضيع الـ{BACKTEST_K} المرشحة
              (أو أقل إن لم تتوفر {BACKTEST_K}).
            </p>
            <p className="text-[11px] text-muted-foreground">
              التكرار البسيط دون ترجيح السنوات الحديثة: {test.simple}%
              {test.exams < 10 && " · ⚠️ العينة صغيرة، فلا يُعتمد على هذا الرقم"}
            </p>
          </>
        ) : (
          <p className="mt-1 text-[11px] text-muted-foreground">
            لا تكفي السنوات المتوفرة لاختبار الدقة.
          </p>
        )}
      </div>

      <ol className="mt-3 divide-y">
        {ranked.map((topic, index) => {
          const score = Math.round((scores.get(topic.key) ?? 0) * 100);
          const trend = trendLabel[topicTrend(exams, topic.key)];
          return (
            <li key={topic.key} className="py-3">
              <details className="group">
                <summary className="cursor-pointer list-none">
                  <span className="flex items-center gap-3">
                    <span className="w-5 shrink-0 text-center text-xs font-bold text-primary">{index + 1}</span>
                    <span className="min-w-0 flex-1 break-words text-sm font-medium transition group-hover:text-primary">
                      <bdi>{topic.label}</bdi>
                    </span>
                    {trend && <span className="shrink-0 text-[10px] text-muted-foreground">{trend}</span>}
                    <span className="w-7 shrink-0 text-end text-sm font-bold text-primary">{score}</span>
                  </span>
                  <span aria-hidden className="ms-8 mt-2 block h-1 overflow-hidden rounded-full bg-secondary">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${score}%` }} />
                  </span>
                  <span className="ms-8 mt-1 block text-[11px] text-muted-foreground">
                    {topic.exams.length} من {stats.taggedCount} امتحانات ({topic.percent}%، بهامش تقريبي {topic.low}–{topic.high}%) · آخر ظهور {topic.years[topic.years.length - 1]}
                  </span>
                </summary>
                <div className="ms-8 mt-1">
                  <ExamLinks exams={topic.exams} />
                </div>
              </details>
            </li>
          );
        })}
      </ol>
      <p className={note}>
        المؤشر (من 100) ترتيب للأولوية وليس احتمال ظهور الموضوع: متوسط بايزي لتكراره، وتنخفض أهمية الامتحان إلى النصف كل 3 سنوات. اضغط على موضوع لحل امتحاناته.
      </p>
    </>
  );
}

function Heatmap({ exams, topics }: { exams: ReviewExam[]; topics: ReviewTopic[] }) {
  const [cell, setCell] = useState<{ key: string; year: number } | null>(null);
  const years = [...new Set(exams.filter((e) => examTags(e).size > 0).map((e) => e.year))].sort((a, b) => b - a);
  const totals = new Map(
    years.map((year) => [year, exams.filter((e) => e.year === year && examTags(e).size > 0).length]),
  );
  const selected = cell ? topics.find((topic) => topic.key === cell.key) : undefined;

  return (
    <>
      <div className="overflow-x-auto" dir="ltr">
        <table className="border-separate border-spacing-1 text-[10px]">
          <thead>
            <tr>
              <th />
              {years.map((year) => <th key={year} className="px-1 font-medium text-muted-foreground">{year}</th>)}
            </tr>
          </thead>
          <tbody>
            {topics.map((topic) => (
              <tr key={topic.key}>
                <th title={topic.label} className="sticky left-0 max-w-[130px] truncate bg-background pr-2 text-left font-medium sm:max-w-[240px]">
                  <bdi>{topic.label}</bdi>
                </th>
                {years.map((year) => {
                  const count = topic.exams.filter((e) => e.year === year).length;
                  const total = totals.get(year) ?? 0;
                  const share = total ? count / total : 0;
                  const active = cell?.key === topic.key && cell.year === year;
                  return (
                    <td key={year}>
                      <button
                        type="button"
                        disabled={count === 0}
                        onClick={() => setCell({ key: topic.key, year })}
                        aria-label={`${topic.label} ${year}: ${count}/${total}`}
                        aria-pressed={active}
                        className={`relative block h-8 w-10 overflow-hidden rounded-md border ${active ? "ring-2 ring-primary" : ""}`}
                      >
                        <span aria-hidden className="absolute inset-0 bg-primary" style={{ opacity: count ? 0.12 + share * 0.5 : 0 }} />
                        <span className="relative font-semibold">{count ? `${count}/${total}` : ""}</span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={note}>كل خانة: عدد امتحانات السنة التي ظهر فيها الموضوع من عدد امتحاناتها الموسومة. اللون الأغمق نسبة أعلى. اضغط على خانة.</p>
      {cell && selected && (
        <div className="mt-3 rounded-lg border bg-card p-3">
          <p className="text-xs font-bold"><bdi>{selected.label}</bdi> · {cell.year}</p>
          <ExamLinks exams={selected.exams.filter((e) => e.year === cell.year)} />
        </div>
      )}
    </>
  );
}

function Network({ topics }: { topics: ReviewTopic[] }) {
  const links = useMemo(() => topicLinks(topics), [topics]);
  const [active, setActive] = useState<string | null>(null);

  if (links.length === 0) {
    return <p className={note}>لا توجد مواضيع ظهرت معًا في امتحانين على الأقل.</p>;
  }

  const points = new Map(
    topics.map((topic, i) => {
      const angle = (2 * Math.PI * i) / topics.length - Math.PI / 2;
      return [topic.key, { x: 160 + 125 * Math.cos(angle), y: 160 + 125 * Math.sin(angle) }];
    }),
  );
  const related = links.filter((link) => !active || link.a === active || link.b === active);
  const name = (key: string) => topics.find((topic) => topic.key === key)?.label ?? key;
  const isNear = (key: string) =>
    !active || key === active || related.some((link) => link.a === key || link.b === key);
  const toggle = (key: string) => setActive(active === key ? null : key);

  return (
    <>
      <svg viewBox="0 0 320 320" className="mx-auto w-full max-w-sm" role="group" aria-label="شبكة المواضيع">
        {related.map((link) => {
          const a = points.get(link.a)!;
          const b = points.get(link.b)!;
          return (
            <line key={`${link.a}|${link.b}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              className="stroke-primary" strokeWidth={1 + link.jaccard * 4} strokeOpacity={0.15 + link.jaccard * 0.55} />
          );
        })}
        {topics.map((topic, i) => {
          const p = points.get(topic.key)!;
          return (
            <g key={topic.key} role="button" tabIndex={0} aria-pressed={active === topic.key} aria-label={topic.label}
              onClick={() => toggle(topic.key)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  toggle(topic.key);
                }
              }}
              className="cursor-pointer outline-none [&:focus-visible>circle]:stroke-[4px]" opacity={isNear(topic.key) ? 1 : 0.25}>
              <title>{topic.label}</title>
              <circle cx={p.x} cy={p.y} r={12 + Math.min(10, topic.exams.length)}
                className={active === topic.key ? "fill-primary stroke-primary" : "fill-card stroke-primary"} strokeWidth={1.5} />
              <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central"
                className={`text-[11px] font-bold ${active === topic.key ? "fill-primary-foreground" : "fill-foreground"}`}>
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      <ol className="mt-2 grid gap-x-4 sm:grid-cols-2">
        {topics.map((topic, i) => (
          <li key={topic.key}>
            <button type="button" onClick={() => toggle(topic.key)}
              className={`w-full py-1 text-start text-[11px] transition hover:text-primary ${active === topic.key ? "font-bold text-primary" : ""}`}>
              <span className="inline-block w-5 font-bold text-primary">{i + 1}</span>
              <bdi>{topic.label}</bdi>
            </button>
          </li>
        ))}
      </ol>
      <h3 className="mt-4 text-xs font-bold">{active ? "المواضيع المرتبطة به" : "أقوى العلاقات"}</h3>
      {related.length === 0 ? (
        <p className={note}>لا توجد علاقة متكررة لهذا الموضوع.</p>
      ) : (
        <ul className="mt-1 divide-y">
          {related.slice(0, 6).map((link) => (
            <li key={`${link.a}|${link.b}`} className="flex items-center gap-3 py-2 text-[11px]">
              <span className="min-w-0 flex-1"><bdi>{name(link.a)}</bdi> ↔ <bdi>{name(link.b)}</bdi></span>
              <span className="shrink-0 text-muted-foreground">معًا {link.count} مرات · {Math.round(link.jaccard * 100)}%</span>
            </li>
          ))}
        </ul>
      )}
      <p className={note}>يتصل موضوعان إذا ظهرا في امتحانين مشتركين على الأقل. النسبة هي معامل جاكار: الامتحانات المشتركة من مجموع امتحاناتهما.</p>
    </>
  );
}

function Exams({ exams }: { exams: ReviewExam[] }) {
  return (
    <>
      {buildYearStats(exams).map((row) => (
        <details key={row.year} className="border-b py-3">
          <summary className="cursor-pointer text-xs font-medium">
            {row.year} — الامتحانات: {row.exams.length} · الموسومة: {row.tagged}
          </summary>
          <ul className="mt-2 space-y-3">
            {row.exams.map((exam) => (
              <li key={exam.slug}>
                <Link href={`/topics/${exam.slug}`} className="text-xs font-semibold transition hover:text-primary">
                  {examName(exam)} · {exam.specialtyName} ←
                </Link>
                <div className="mt-1 flex flex-wrap gap-1">
                  {examTags(exam).size === 0 ? (
                    <span className="text-[11px] text-muted-foreground">بلا وسوم</span>
                  ) : (
                    [...examTags(exam)].map(([key, label]) => (
                      <bdi key={key} className="rounded-md bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">{label}</bdi>
                    ))
                  )}
                </div>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </>
  );
}

/** مختبر التحليل لجامعة واحدة: العام وكل تخصص على حدة */
export function ReviewLab({ exams }: { exams: ReviewExam[] }) {
  const groups = useMemo(() => {
    const general = exams.filter((exam) => exam.examType === "general");
    const specialty = exams.filter((exam) => exam.examType === "specialty");
    const names = [...new Set(specialty.map((exam) => exam.specialtyName))].sort((a, b) => a.localeCompare(b, "ar"));
    return [
      ...(general.length ? [{ id: "general", name: "المسابقة العامة", exams: general }] : []),
      ...names.map((name) => ({ id: `s:${name}`, name, exams: specialty.filter((exam) => exam.specialtyName === name) })),
    ];
  }, [exams]);
  const [groupId, setGroupId] = useState(groups[0]?.id);
  const [tab, setTab] = useState<Tab>("outlook");
  const group = groups.find((item) => item.id === groupId) ?? groups[0];
  const stats = useMemo(() => buildReviewStats(group.exams), [group]);
  const mapTopics = stats.topics.filter((topic) => topic.exams.length >= 2).slice(0, MAP_TOPICS);
  const years = group.exams.map((exam) => exam.year);

  return (
    <div className="mt-4">
      <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="المسابقة">
        {groups.map((item) => (
          <button key={item.id} type="button" aria-pressed={item.id === group.id}
            onClick={() => setGroupId(item.id)} className={pill(item.id === group.id)}>
            {item.name}
          </button>
        ))}
      </div>

      <p className={note}>
        {Math.min(...years)}–{Math.max(...years)} · الامتحانات: {stats.total} · الموسومة: {stats.taggedCount} · المواضيع: {stats.topics.length}
      </p>

      <div className="mt-3 flex gap-4 overflow-x-auto border-b" role="group" aria-label="طريقة العرض">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}
            className={`-mb-px shrink-0 border-b-2 pb-2 text-xs transition ${
              tab === id ? "border-primary font-bold text-primary" : "border-transparent text-muted-foreground hover:text-primary"
            }`}>
            {label}
          </button>
        ))}
      </div>

      {/* المفتاح يعيد ضبط الاختيارات عند تغيير المسابقة */}
      <div key={group.id} className="mt-4">
        {tab === "exams" ? (
          <Exams exams={group.exams} />
        ) : !stats.enough ? (
          <>
            <p className="rounded-lg border bg-card p-3 text-xs">
              البيانات غير كافية للتحليل (أقل من {MIN_TAGGED_EXAMS} امتحانات موسومة). هذه الامتحانات المتوفرة:
            </p>
            <ExamLinks exams={group.exams} />
          </>
        ) : tab === "outlook" ? (
          <Outlook exams={group.exams} />
        ) : mapTopics.length === 0 ? (
          <p className={note}>لم يتكرر أي موضوع في أكثر من امتحان.</p>
        ) : tab === "heatmap" ? (
          <Heatmap exams={group.exams} topics={mapTopics} />
        ) : (
          <Network topics={mapTopics} />
        )}
      </div>

      <p className="mt-6 text-center text-[11px] text-muted-foreground">
        مبني على الامتحانات المنشورة في المنصة فقط. لا يمكن لأي نموذج معرفة ما ستختاره لجنة المسابقة.
      </p>
    </div>
  );
}
