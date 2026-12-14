import {
  SOCIAL_PROVIDERS,
  socialProviderEnabled,
  type SocialProvider,
} from "@/lib/appwrite-auth";

// أزرار اجتماعية صغيرة عبر Appwrite Auth — تظهر فقط عند تفعيل كل مزود
// بمتغير بيئة، فلا يظهر زر مكسور قبل إعداد تطبيقات المزودين.
const ICONS: Record<SocialProvider, { label: string; path: string }> = {
  facebook: {
    label: "الدخول بحساب Facebook",
    path: "M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3v-3.5h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z",
  },
  github: {
    label: "الدخول بحساب GitHub",
    path: "M12 .297c-6.63 0-12 5.373-12 12c0 5.303 3.438 9.8 8.205 11.385c.6.113.82-.258.82-.577c0-.285-.01-1.04-.015-2.04c-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729c1.205.084 1.838 1.236 1.838 1.236c1.07 1.835 2.809 1.305 3.495.998c.108-.776.417-1.305.76-1.605c-2.665-.3-5.466-1.332-5.466-5.93c0-1.31.465-2.38 1.235-3.22c-.135-.303-.54-1.523.105-3.176c0 0 1.005-.322 3.3 1.23c.96-.267 1.98-.399 3-.405c1.02.006 2.04.138 3 .405c2.28-1.552 3.285-1.23 3.285-1.23c.645 1.653.24 2.873.12 3.176c.765.84 1.23 1.91 1.23 3.22c0 4.61-2.805 5.625-5.475 5.92c.42.36.81 1.096.81 2.22c0 1.606-.015 2.896-.015 3.286c0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  },
  linkedin: {
    label: "الدخول بحساب LinkedIn",
    path: "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0z",
  },
};

export function SocialButtons({ callbackUrl = "/" }: { callbackUrl?: string }) {
  const enabled = SOCIAL_PROVIDERS.filter(socialProviderEnabled);
  if (enabled.length === 0) return null;
  return (
    <div className="mt-4 flex items-center justify-center gap-3">
      {enabled.map((provider) => (
        <a
          key={provider}
          href={`/api/auth/appwrite/start?provider=${provider}&callbackUrl=${encodeURIComponent(callbackUrl)}`}
          aria-label={ICONS[provider].label}
          title={ICONS[provider].label}
          className="flex h-10 w-10 items-center justify-center rounded-full border bg-transparent transition hover:bg-accent"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d={ICONS[provider].path} />
          </svg>
        </a>
      ))}
    </div>
  );
}
