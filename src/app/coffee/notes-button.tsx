"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * زر «ملاحظاتي» في صفحة القهوة:
 * - المشرف / المطوّر: يفتح صفحة الدفاتر مباشرة.
 * - غيره: يظهر إشعار بسيط يوضح أن الصفحة للمشرفين فقط.
 */
export function NotesButton({ isAdmin }: { isAdmin: boolean }) {
  const [notice, setNotice] = useState(false);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(false), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  if (isAdmin) {
    return (
      <div className="coffee-notes">
        <Link href="/notes" className="coffee-notes__btn">
          ملاحظاتي
        </Link>
      </div>
    );
  }

  return (
    <div className="coffee-notes">
      <button type="button" className="coffee-notes__btn" onClick={() => setNotice(true)} aria-describedby="coffee-notes-msg">
        ملاحظاتي
      </button>
      {notice && (
        <p id="coffee-notes-msg" role="status" className="coffee-notes__msg">
          هذه الصفحة متاحة للمشرفين والمطوّر فقط.
        </p>
      )}
    </div>
  );
}
