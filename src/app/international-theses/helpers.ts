import type { Sort } from "mongodb";

export const PAGE_SIZE = 20;
export const PAGE_PADDING = 2;

export type SP = Record<string, string | string[] | undefined>;

export function one(sp: SP, key: string): string {
  const v = sp[key];
  return (Array.isArray(v) ? v[0] : v) || "";
}

/** نافذة أرقام الصفحات حول الصفحة الحالية (مطابقة لصفحة /theses تمامًا) */
export function pageWindow(
  page: number,
  pages: number,
  pad = PAGE_PADDING,
): number[] {
  const out: number[] = [];
  const from = Math.max(1, page - pad);
  const to = Math.min(pages, page + pad);
  if (from > 1) {
    out.push(1);
    if (from > 2) out.push(0);
  }
  for (let p = from; p <= to; p++) out.push(p);
  if (to < pages) {
    if (to < pages - 1) out.push(0);
    out.push(pages);
  }
  return out;
}

export function resolveSort(sortKey: string): Sort {
  if (sortKey === "year_asc") return { year: 1, _id: 1 };
  if (sortKey === "title_asc") return { title: 1, _id: 1 };
  return { year: -1, _id: 1 };
}

export const pageBtn =
  "min-w-[1.9rem] rounded-full border px-2.5 py-1 text-center transition hover:border-primary hover:text-primary";
export const pageBtnActive =
  "min-w-[1.9rem] rounded-full border border-primary bg-primary px-2.5 py-1 text-center font-bold text-primary-foreground";
