"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type AdminNavGroup = {
  id: "content" | "users" | "system" | "settings";
  title: string;
  items: Array<{ href: string; label: string }>;
};

export function AdminNav({ groups }: { groups: AdminNavGroup[] }) {
  const pathname = usePathname();

  function isActive(href: string): boolean {
    if (!pathname) return false;
    if (href === "/admin") return pathname === "/admin";
    if (href === "/admin/ai" && pathname.startsWith("/admin/ai/usage")) {
      return false;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <nav
      aria-label="قائمة لوحة الإدارة"
      className="mt-4 grid gap-2.5 rounded-2xl border bg-card/60 p-3 text-xs sm:grid-cols-2 lg:grid-cols-4"
    >
      {groups.map((group) => (
        <div
          key={group.id}
          className="rounded-xl border border-border/60 bg-background/70 p-2.5"
        >
          <p className="mb-2 px-1 text-[11px] font-bold text-muted-foreground">
            {group.title}
          </p>
          <div className="flex flex-wrap gap-1">
            {group.items.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-2.5 py-1 transition ${
                    active
                      ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                      : "text-foreground/85 hover:bg-secondary hover:text-secondary-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
