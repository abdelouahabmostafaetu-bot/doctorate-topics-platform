import type { Metadata } from "next";
import { requireNotesAdmin } from "@/lib/notes-admin";
import "./notes.css";

// دفاتر الملاحظات للمشرفين فقط — لا تُفهرس ولا تُخزَّن
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function NotesLayout({ children }: { children: React.ReactNode }) {
  await requireNotesAdmin();
  return (
    <div dir="ltr" className="notes-root text-left">
      {children}
    </div>
  );
}
