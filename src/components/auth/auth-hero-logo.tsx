export function AuthHeroLogo() {
  return (
    <div className="relative mx-auto flex w-64 items-center justify-center select-none">
      {/* رموز رياضية طافية خفيفة جدًا في الخلفية تضفي طابعًا أكاديميًا حيًا */}
      <span
        aria-hidden="true"
        dir="ltr"
        className="pointer-events-none absolute -top-2 -right-3 font-serif text-sm text-primary/25 animate-pulse"
      >
        ∫
      </span>
      <span
        aria-hidden="true"
        dir="ltr"
        className="pointer-events-none absolute -top-1 -left-3 font-serif text-xs text-primary/20 animate-pulse [animation-delay:700ms]"
      >
        ∑
      </span>
      <span
        aria-hidden="true"
        dir="ltr"
        className="pointer-events-none absolute bottom-2 -right-2 font-serif text-xs text-primary/20 animate-pulse [animation-delay:1300ms]"
      >
        ∞
      </span>
      <span
        aria-hidden="true"
        dir="ltr"
        className="pointer-events-none absolute bottom-2 -left-2 font-serif text-xs text-primary/25 animate-pulse [animation-delay:400ms]"
      >
        ∇
      </span>

      {/* توهّج خلفي ناعم جدًا يتكيّف مع وضع النهار والوضع المظلم */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 inset-y-4 rounded-full bg-primary/8 blur-2xl dark:bg-sky-400/10"
      />

      {/* نسخة وضع النهار — شفافة بالكامل (Animated WebP) تندمج مع أي خلفية بدون أي إطار أو مستطيل */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/auth-logo-light.webp"
        alt="DocMath DZ"
        width={640}
        height={360}
        fetchPriority="high"
        className="relative block h-auto w-full object-contain dark:hidden"
      />

      {/* نسخة الوضع المظلم — شفافة بالكامل (Animated WebP) تندمج مع خلفية الوضع الليلي والتوهج الخلفي */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/auth-logo-dark.webp"
        alt="DocMath DZ"
        width={640}
        height={360}
        fetchPriority="high"
        className="relative hidden h-auto w-full object-contain dark:block"
      />
    </div>
  );
}
