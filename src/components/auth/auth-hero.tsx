import Link from "next/link";

// صورة علوية لصفحتي الدخول والتسجيل: رسم رياضي بسيط (SVG) بدون ملفات صور
export function AuthHero({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="relative h-60 w-full overflow-hidden rounded-b-[2rem] shadow-lg sm:h-64">
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 480 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ah-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0b1437" />
            <stop offset="0.55" stopColor="#1e3a8a" />
            <stop offset="1" stopColor="#0e7490" />
          </linearGradient>
          <radialGradient id="ah-glow" cx="0.5" cy="0.4" r="0.6">
            <stop offset="0" stopColor="#38bdf8" stopOpacity="0.35" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
          <pattern
            id="ah-grid"
            width="30"
            height="30"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M30 0H0V30"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.06"
            />
          </pattern>
        </defs>

        <rect width="480" height="300" fill="url(#ah-bg)" />
        <rect width="480" height="300" fill="url(#ah-grid)" />
        <rect width="480" height="300" fill="url(#ah-glow)" />

        {/* منحنيات جيبية */}
        <path
          d="M0 225 C 40 165, 80 165, 120 225 S 200 285, 240 225 S 320 165, 360 225 S 440 285, 480 225"
          fill="none"
          stroke="#7dd3fc"
          strokeOpacity="0.5"
          strokeWidth="2"
        />
        <path
          d="M0 245 C 40 195, 80 195, 120 245 S 200 295, 240 245 S 320 195, 360 245 S 440 295, 480 245"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.2"
          strokeWidth="1.5"
        />

        {/* دائرة ومثلث */}
        <g fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="1.5">
          <circle cx="410" cy="72" r="46" />
          <path d="M410 26 L450 95 L370 95 Z" />
          <circle cx="70" cy="190" r="22" />
        </g>

        {/* رموز رياضية */}
        <g
          fill="#ffffff"
          fontFamily="Georgia, 'Times New Roman', serif"
        >
          <text x="26" y="96" fontSize="76" fillOpacity="0.14">∫</text>
          <text x="118" y="52" fontSize="34" fillOpacity="0.24">π</text>
          <text x="418" y="212" fontSize="56" fillOpacity="0.14">Σ</text>
          <text x="30" y="276" fontSize="46" fillOpacity="0.16">∞</text>
          <text x="332" y="276" fontSize="38" fillOpacity="0.16">√x</text>
          <text x="196" y="286" fontSize="15" fillOpacity="0.3">eⁱπ + 1 = 0</text>
          <text x="292" y="38" fontSize="15" fillOpacity="0.26">∂f/∂x</text>
          <text x="150" y="238" fontSize="14" fillOpacity="0.22">a² + b² = c²</text>
        </g>
      </svg>

      <Link
        href="/"
        aria-label="العودة إلى الصفحة الرئيسية"
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow transition hover:bg-white"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </Link>

      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
        <p className="font-serif text-3xl font-bold tracking-wide drop-shadow sm:text-4xl">
          DocMath <span className="text-sky-300">DZ</span>
        </p>
        <h1 className="mt-3 text-lg font-bold">{title}</h1>
        <p className="mt-1 text-xs text-white/75">{subtitle}</p>
      </div>
    </div>
  );
}
