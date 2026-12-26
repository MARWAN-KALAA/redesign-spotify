import type { Track } from "@/lib/data";

/** Procedural gradient cover art — CSS gradient + inline SVG shapes only. */
export default function Cover({
  track,
  className = "",
  rounded = "rounded-2xl",
}: {
  track: Track;
  className?: string;
  rounded?: string;
}) {
  return (
    <div
      aria-hidden
      className={`relative aspect-square shrink-0 overflow-hidden ${rounded} ${className}`}
      style={{
        background: `linear-gradient(135deg, ${track.from} 0%, ${track.via} 55%, ${track.to} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        {track.art === "sun" && (
          <>
            <circle cx="50" cy="58" r="26" fill="#FFFFFF" opacity="0.9" />
            <rect x="0" y="58" width="100" height="42" fill="#052E16" opacity="0.35" />
            {[64, 72, 80, 88].map((y) => (
              <rect key={y} x="0" y={y} width="100" height="2.4" fill="#FFFFFF" opacity="0.5" />
            ))}
          </>
        )}
        {track.art === "moon" && (
          <>
            <circle cx="62" cy="38" r="20" fill="#FDE68A" />
            <circle cx="72" cy="32" r="17" fill={track.via} opacity="0.85" />
            {[
              [18, 22],
              [30, 44],
              [14, 62],
              [84, 70],
              [44, 16],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="#FFFFFF" opacity="0.9" />
            ))}
            <path d="M0 84 Q 25 70 50 84 T 100 84 V100 H0 Z" fill="#1E1B4B" opacity="0.55" />
          </>
        )}
        {track.art === "waves" && (
          <>
            {[30, 45, 60, 75].map((y, i) => (
              <path
                key={y}
                d={`M0 ${y} Q 25 ${y - 12} 50 ${y} T 100 ${y}`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3.2"
                opacity={0.9 - i * 0.18}
                strokeLinecap="round"
              />
            ))}
            <circle cx="78" cy="20" r="9" fill="#FEF9C3" />
          </>
        )}
        {track.art === "rings" && (
          <>
            {[38, 29, 20, 11].map((r, i) => (
              <circle
                key={r}
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="4"
                opacity={0.35 + i * 0.18}
              />
            ))}
            <circle cx="50" cy="50" r="4.5" fill="#FFFFFF" />
          </>
        )}
        {track.art === "grid" && (
          <>
            {Array.from({ length: 5 }).map((_, i) => (
              <line
                key={`v${i}`}
                x1={16 + i * 17}
                y1="8"
                x2={16 + i * 17}
                y2="92"
                stroke="#FFFFFF"
                strokeWidth="1.6"
                opacity="0.45"
              />
            ))}
            {Array.from({ length: 5 }).map((_, i) => (
              <line
                key={`h${i}`}
                x1="8"
                y1={16 + i * 17}
                x2="92"
                y2={16 + i * 17}
                stroke="#FFFFFF"
                strokeWidth="1.6"
                opacity="0.45"
              />
            ))}
            <circle cx="50" cy="50" r="15" fill="#FFFFFF" opacity="0.92" />
            <circle cx="50" cy="50" r="6" fill={track.via} />
          </>
        )}
        {track.art === "peaks" && (
          <>
            <path d="M0 88 L26 40 L44 68 L62 26 L82 60 L100 38 V100 H0 Z" fill="#052E16" opacity="0.5" />
            <path
              d="M0 88 L26 40 L44 68 L62 26 L82 60 L100 38"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinejoin="round"
              opacity="0.9"
            />
            <circle cx="84" cy="18" r="7" fill="#ECFCCB" />
          </>
        )}
      </svg>
    </div>
  );
}
