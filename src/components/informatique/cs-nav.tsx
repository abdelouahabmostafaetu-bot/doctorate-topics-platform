import Link from "next/link";

// شريط تنقل قسم الإعلام الآلي — جميع الروابط داخل /informatique فقط
// مع رابط عودة صريح وواضح إلى قسم الرياضيات (/) عند الرغبة.
const LINKS = [
  { href: "/informatique", label: "رئيسية الإعلام الآلي" },
  { href: "/informatique/topics", label: "تصفح المواضيع" },
  { href: "/informatique/universities", label: "الجامعات" },
  { href: "/informatique/news", label: "إعلانات المسابقات" },
  { href: "/informatique/stories", label: "تجارب الدكتوراه" },
  { href: "/informatique/library", label: "المكتبة" },
  { href: "/informatique/lectures", label: "المحاضرات" },
  { href: "/informatique/opportunities", label: "فرص الدكتوراه" },
];

export function CsNav({ current }: { current?: string }) {
  return (
    <nav aria-label="قسم الإعلام الآلي" className="mb-8">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Link
          href="/"
          className="rounded-full border px-3 py-1.5 text-muted-foreground transition hover:border-primary hover:text-primary"
        >
          ← DocMath DZ · الرياضيات
        </Link>
        <span aria-hidden className="text-muted-foreground">
          /
        </span>
        <span className="font-bold">الإعلام الآلي</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={current === link.href ? "page" : undefined}
            className={
              current === link.href
                ? "rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                : "rounded-full border px-4 py-2 text-sm transition hover:border-primary hover:text-primary"
            }
          >
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
