"use client";

// حقل كلمة المرور مع زر العين لإظهار/إخفاء الكلمة
import { useState } from "react";
import { authInputClass } from "@/components/auth/auth-styles";

export function PasswordInput({
  name,
  autoComplete,
  minLength,
  placeholder = "كلمة المرور",
}: {
  name: string;
  autoComplete: string;
  minLength?: number;
  placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        name={name}
        type={visible ? "text" : "password"}
        dir="ltr"
        required
        minLength={minLength}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-label={placeholder}
        className={`${authInputClass} pl-12`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
        className="absolute inset-y-0 left-3 flex items-center px-1 text-primary/80 transition hover:text-primary"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {visible ? (
            <>
              <path d="M3 3l18 18" />
              <path d="M10.6 6.1A10.9 10.9 0 0 1 12 6c6 0 10 6 10 6a17.6 17.6 0 0 1-3.2 3.9M6.6 6.6A17.4 17.4 0 0 0 2 12s4 6 10 6a10 10 0 0 0 4.1-.9" />
              <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
            </>
          ) : (
            <>
              <path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
            </>
          )}
        </svg>
      </button>
    </div>
  );
}
