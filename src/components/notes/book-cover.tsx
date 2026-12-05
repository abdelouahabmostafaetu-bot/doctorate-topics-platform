import type { CSSProperties } from "react";

type BookCoverProps = {
  /** بذرة ثابتة (slug) — نفس البذرة تعطي نفس الغلاف دائمًا */
  seed: string;
  /** حرف يظهر كبيرًا في زاوية الغلاف (مثل أول حرف من المادة) */
  label?: string;
  /** لون الكتاب */
  color: string;
  className?: string;
  style?: CSSProperties;
};

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * غلاف كتاب مولَّد (SVG) — نمط مختلف لكل كتاب (شبكة / منحنى / مدارات / نقاط)
 * يُشتق من البذرة ويُلوَّن بلون الدفتر. زخرفي فقط ويُصيَّر على الخادم.
 */
export function BookCover({ seed, label, color, className = "", style }: BookCoverProps) {
  const h = hash(seed);
  const variant = h % 4;
  const rot = (h % 40) - 20;
  const cx = 50 + (h % 100);
  const cy = 60 + ((h >> 3) % 110);
  const gid = `bc-${h.toString(36)}`;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 200 270"
      preserveAspectRatio="xMidYMid slice"
      className={`h-full w-full ${className}`.trim()}
      style={style}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={color} />
          <stop offset="100%" stopColor="#0b0f14" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      <rect width="200" height="270" fill={`url(#${gid})`} />

      <g stroke="#ffffff" fill="none" strokeWidth={1.2} opacity={0.28}>
        {variant === 0 &&
          [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <line key={i} x1={i * 28} y1="0" x2={i * 28 - 70} y2="270" />
          ))}
        {variant === 1 && (
          <path
            d="M-10 210 C 40 70, 100 70, 130 150 S 200 240, 230 110"
            strokeWidth={1.8}
            transform={`rotate(${rot} 100 135)`}
          />
        )}
        {variant === 2 && (
          <>
            <circle cx={cx} cy={cy} r="62" />
            <circle cx={cx} cy={cy} r="42" opacity={0.7} />
            <circle cx={cx} cy={cy} r="20" opacity={0.5} />
          </>
        )}
        {variant === 3 &&
          [0, 1, 2, 3, 4, 5].flatMap((r) =>
            [0, 1, 2, 3, 4].map((c) => (
              <circle key={`${r}-${c}`} cx={24 + c * 38} cy={34 + r * 40} r="2.2" fill="#ffffff" stroke="none" />
            )),
          )}
      </g>

      {/* شريط الكعب على الجانب الأيسر */}
      <rect width="9" height="270" fill="#000000" opacity={0.28} />
      <rect x="9" width="1.5" height="270" fill="#ffffff" opacity={0.18} />

      {label ? (
        <text
          x="22"
          y="244"
          fontSize="74"
          fontFamily="Georgia, 'Times New Roman', serif"
          fill="#ffffff"
          opacity={0.88}
        >
          {label.charAt(0).toUpperCase()}
        </text>
      ) : null}
    </svg>
  );
}
