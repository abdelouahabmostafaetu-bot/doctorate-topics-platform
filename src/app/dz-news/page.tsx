import { latestDzNews } from "@/lib/dz-news/harvest";

export const revalidate = 1800;
export const metadata = { title: "أخبار دكتوراه الرياضيات في الجزائر" };

export default async function DzNewsPage() {
  const items = await latestDzNews(100);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10" dir="rtl">
      <h1 className="text-2xl font-bold">🔔 آخر أخبار دكتوراه الرياضيات في الجزائر</h1>
      <p className="mt-2 text-sm text-muted-foreground">تُجمع تلقائيًا من المواقع الرسمية للجامعات ووزارة التعليم العالي. تأكد دائمًا من الإعلان الأصلي.</p>
      <ul className="mt-6 space-y-3">
        {items.map((n) => (
          <li key={n.sourceUrl} className="rounded-xl border p-4">
            <a href={n.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-primary">{n.title}</a>
            <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span>{n.university}</span><span>· {n.publishedAt}</span>
              {n.registration && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">تسجيل / مسابقة</span>}
              {!n.mathSpecific && <span className="rounded-full bg-muted px-2 py-0.5">إعلان عام — تحقق من تخصص الرياضيات</span>}
              {n.deadline && <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-600">آخر أجل {n.deadline}</span>}
            </div>
          </li>
        ))}
        {!items.length && <li className="text-muted-foreground">لا توجد أخبار بعد.</li>}
      </ul>
    </div>
  );
}
