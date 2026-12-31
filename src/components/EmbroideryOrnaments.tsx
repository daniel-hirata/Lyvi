/**
 * Hand-crafted inline SVG embroidered gothic ornaments directly inspired
 * by the user's reference moodboard (Requiem, Kissing Death, Rock Alarm,
 * The Last Dinner Party beaded/rosary borders & delicate moth filigree).
 */

export function EmbroideredCorner({
  position,
  className = '',
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
  className?: string;
}) {
  const transforms = {
    tl: '',
    tr: 'scale(-1, 1)',
    bl: 'scale(1, -1)',
    br: 'scale(-1, -1)',
  };

  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: transforms[position] }}
    >
      {/* Thorny wine embroidery stem */}
      <path
        d="M3 41V16C3 8.8 8.8 3 16 3H41"
        stroke="#8c233f"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M7 33V16C7 11 11 7 16 7H33"
        stroke="#bfa0f0"
        strokeWidth="0.9"
        strokeDasharray="2 3"
        opacity="0.72"
      />
      {/* Embroidered rose blossom & leaves */}
      <circle cx="11" cy="11" r="3.2" fill="#561224" stroke="#bfa0f0" strokeWidth="0.8" />
      <circle cx="11" cy="11" r="1.2" fill="#dac9f8" />
      <path
        d="M14.5 9.5C18 7 21 8.5 22 10.5C19.5 11.5 16.5 11 14.5 9.5Z"
        fill="#721931"
        opacity="0.9"
      />
      <path
        d="M9.5 14.5C7 18 8.5 21 10.5 22C11.5 19.5 11 16.5 9.5 14.5Z"
        fill="#721931"
        opacity="0.9"
      />
      {/* Beaded corner tip dots */}
      <circle cx="29" cy="3" r="1.3" fill="#dfd2c4" opacity="0.75" />
      <circle cx="3" cy="29" r="1.3" fill="#dfd2c4" opacity="0.75" />
    </svg>
  );
}

export function EmbroideredMoth({ className = '' }: { className?: string }) {
  return (
    <svg
      width="32"
      height="20"
      viewBox="0 0 32 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 10C13 4 5 2 3 6C1.5 9 6 12 10 12C12.5 12 14.5 11 16 10Z"
        fill="#3d0c19"
        stroke="#bfa0f0"
        strokeWidth="0.9"
      />
      <path
        d="M16 10C19 4 27 2 29 6C30.5 9 26 12 22 12C19.5 12 17.5 11 16 10Z"
        fill="#3d0c19"
        stroke="#bfa0f0"
        strokeWidth="0.9"
      />
      <path
        d="M15.5 11C13 13 9 16 10 17.5C11 18.8 14.5 16 16 13.5C17.5 16 21 18.8 22 17.5C23 16 19 13 16.5 11"
        stroke="#dfd2c4"
        strokeWidth="0.85"
        strokeDasharray="1.5 1.5"
      />
      <ellipse cx="16" cy="10.5" rx="1.2" ry="4" fill="#dac9f8" />
      <path d="M15 6.5L13.2 3.8M17 6.5L18.8 3.8" stroke="#dfd2c4" strokeWidth="0.7" />
      <circle cx="9.5" cy="7.5" r="1.2" fill="#dac9f8" opacity="0.75" />
      <circle cx="22.5" cy="7.5" r="1.2" fill="#dac9f8" opacity="0.75" />
    </svg>
  );
}

export function BeadedDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <div className="embroidery-stitch-wine flex-1 max-w-[140px]" />
      <svg width="24" height="16" viewBox="0 0 24 16" fill="none">
        <path d="M12 1L14.5 8L12 15L9.5 8L12 1Z" stroke="#bfa0f0" strokeWidth="0.9" fill="#561224" />
        <path d="M2 8L8 6.5L10 8L8 9.5L2 8Z" fill="#721931" />
        <path d="M22 8L16 6.5L14 8L16 9.5L22 8Z" fill="#721931" />
        <circle cx="12" cy="8" r="1.4" fill="#f2e9df" />
      </svg>
      <div className="embroidery-stitch-wine flex-1 max-w-[140px]" />
    </div>
  );
}

export function WaxSeal({ active = false }: { active?: boolean }) {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path
        d="M24 4C29 4 32 7 36 9C40 11 43 16 43 22C43 28 41 34 36 38C31 42 27 44 21 43C15 42 10 38 7 33C4 28 5 20 8 15C11 10 17 4 24 4Z"
        fill={active ? '#721931' : '#4e1021'}
        stroke={active ? '#dac9f8' : '#8c233f'}
        strokeWidth="1.2"
      />
      <circle
        cx="24"
        cy="24"
        r="14"
        stroke={active ? '#dac9f8' : '#b8a799'}
        strokeWidth="0.9"
        strokeDasharray="2 2"
        opacity="0.78"
      />
      <text
        x="24"
        y="29"
        textAnchor="middle"
        fill="#f2e9df"
        fontFamily="Pirata One, Georgia, serif"
        fontSize="16"
      >
        L
      </text>
    </svg>
  );
}

/** Tiny pixel-art portrait of Daniel for the embroidered dialogue box */
export function DanielPixelPortrait() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 16 16"
      className="pixel-crisp shrink-0 bg-[#140d19] border border-[#721931]"
      aria-hidden="true"
    >
      {/* Subtle arched backdrop */}
      <rect x="2" y="2" width="12" height="14" fill="#290710" />
      <rect x="4" y="1" width="8" height="2" fill="#290710" />
      {/* Hair back */}
      <rect x="4" y="3" width="8" height="4" fill="#0b080e" />
      {/* Shoulders / coat */}
      <rect x="3" y="11" width="10" height="5" fill="#16101a" />
      <rect x="6" y="11" width="4" height="5" fill="#721931" />
      <rect x="5" y="11" width="6" height="1" fill="#8d5bd6" />
      {/* Neck & face */}
      <rect x="6" y="9" width="4" height="2" fill="#d9c0b2" />
      <rect x="5" y="5" width="6" height="5" fill="#e6d0c3" />
      {/* Fringe / bangs */}
      <rect x="4" y="3" width="8" height="3" fill="#09060c" />
      <rect x="4" y="5" width="1" height="3" fill="#09060c" />
      <rect x="11" y="5" width="1" height="2" fill="#09060c" />
      <rect x="6" y="5" width="1" height="1" fill="#09060c" />
      {/* Eyes */}
      <rect x="6" y="7" width="1" height="1" fill="#21142b" />
      <rect x="9" y="7" width="1" height="1" fill="#21142b" />
      {/* Gentle smile */}
      <rect x="7" y="9" width="2" height="1" fill="#a86e75" />
    </svg>
  );
}

/**
 * Repeating scalloped gothic lace trim (eyelets, wine loops, and pearl picots)
 * inspired by antique embroidered handkerchiefs and the attached moodboard.
 */
export function GothicLaceTrim({
  side,
  className = '',
}: {
  side: 'top' | 'bottom';
  className?: string;
}) {
  const flipped = side === 'bottom' ? 'scaleY(-1)' : undefined;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none w-full overflow-hidden h-[26px] ${className}`}
      style={{ transform: flipped }}
    >
      <svg className="w-full h-full" preserveAspectRatio="none">
        <defs>
          <pattern
            id={`gothic-lace-pattern-${side}`}
            x="0"
            y="0"
            width="48"
            height="26"
            patternUnits="userSpaceOnUse"
          >
            {/* Top stitched hem */}
            <line x1="0" y1="2" x2="48" y2="2" stroke="#8c233f" strokeWidth="1" />
            <line
              x1="0"
              y1="5"
              x2="48"
              y2="5"
              stroke="#dfd2c4"
              strokeWidth="0.8"
              strokeDasharray="2 3"
              opacity="0.6"
            />
            {/* Scalloped lace arch */}
            <path
              d="M0 7 Q12 24 24 7 Q36 24 48 7"
              fill="#290710"
              fillOpacity="0.48"
              stroke="#bfa0f0"
              strokeWidth="0.9"
              strokeOpacity="0.68"
            />
            {/* Inner eyelet diamond inside each scallop */}
            <path
              d="M12 9 L15 13 L12 17 L9 13 Z"
              fill="none"
              stroke="#dfd2c4"
              strokeWidth="0.7"
              opacity="0.62"
            />
            <path
              d="M36 9 L39 13 L36 17 L33 13 Z"
              fill="none"
              stroke="#dfd2c4"
              strokeWidth="0.7"
              opacity="0.62"
            />
            {/* Tiny hanging picot beads */}
            <circle cx="12" cy="20.5" r="1.2" fill="#dac9f8" opacity="0.82" />
            <circle cx="36" cy="20.5" r="1.2" fill="#dac9f8" opacity="0.82" />
            <circle cx="24" cy="10" r="1.1" fill="#8c233f" stroke="#f2e9df" strokeWidth="0.5" />
            <circle cx="0" cy="10" r="1.1" fill="#8c233f" stroke="#f2e9df" strokeWidth="0.5" />
            <circle cx="48" cy="10" r="1.1" fill="#8c233f" stroke="#f2e9df" strokeWidth="0.5" />
            {/* Tiny cross-stitch dots */}
            <circle cx="6" cy="11" r="0.65" fill="#f2e9df" opacity="0.5" />
            <circle cx="18" cy="11" r="0.65" fill="#f2e9df" opacity="0.5" />
            <circle cx="30" cy="11" r="0.65" fill="#f2e9df" opacity="0.5" />
            <circle cx="42" cy="11" r="0.65" fill="#f2e9df" opacity="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="26" fill={`url(#gothic-lace-pattern-${side})`} />
      </svg>
    </div>
  );
}

/** Vertical delicate rosary pearl & lace stitching rails for left/right hero edges */
export function RosaryBeadSideRail({
  side,
  className = '',
}: {
  side: 'left' | 'right';
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none h-full w-[20px] ${className}`}
      style={{ transform: side === 'right' ? 'scaleX(-1)' : undefined }}
    >
      <svg className="w-full h-full">
        <defs>
          <pattern
            id={`rosary-rail-${side}`}
            x="0"
            y="0"
            width="20"
            height="44"
            patternUnits="userSpaceOnUse"
          >
            <line x1="3" y1="0" x2="3" y2="44" stroke="#721931" strokeWidth="0.9" opacity="0.72" />
            <line
              x1="7"
              y1="0"
              x2="7"
              y2="44"
              stroke="#dfd2c4"
              strokeWidth="0.65"
              strokeDasharray="2 4"
              opacity="0.45"
            />
            <path
              d="M7 0 Q18 11 7 22 Q18 33 7 44"
              fill="#290710"
              fillOpacity="0.28"
              stroke="#bfa0f0"
              strokeWidth="0.7"
              strokeOpacity="0.55"
            />
            <circle cx="13" cy="11" r="1.1" fill="#dac9f8" opacity="0.78" />
            <circle cx="13" cy="33" r="1.1" fill="#dac9f8" opacity="0.78" />
            <path d="M9 22L12 20L15 22L12 24Z" fill="#721931" stroke="#dfd2c4" strokeWidth="0.5" opacity="0.8" />
          </pattern>
        </defs>
        <rect width="20" height="100%" fill={`url(#rosary-rail-${side})`} />
      </svg>
    </div>
  );
}

/** Richer layered lace corner medallion with gothic eyelets, roses, and bead drops */
export function LaceCornerMedallion({
  position,
  className = '',
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
  className?: string;
}) {
  const transforms = {
    tl: '',
    tr: 'scale(-1, 1)',
    bl: 'scale(1, -1)',
    br: 'scale(-1, -1)',
  };

  return (
    <svg
      width="96"
      height="96"
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: transforms[position] }}
    >
      {/* Delicate outer lace fan quarter-web */}
      <path
        d="M8 86 Q8 8 86 8"
        stroke="#8c233f"
        strokeWidth="1.2"
        opacity="0.75"
      />
      <path
        d="M8 72 Q22 22 72 8"
        stroke="#bfa0f0"
        strokeWidth="0.9"
        strokeDasharray="2 3"
        opacity="0.72"
      />
      {/* Scalloped lace arcs */}
      <path
        d="M12 56 Q22 44 26 30 Q44 22 56 12"
        fill="#290710"
        fillOpacity="0.45"
        stroke="#dfd2c4"
        strokeWidth="0.8"
        opacity="0.78"
      />
      {/* Eyelet petals radiating from corner */}
      <ellipse cx="23" cy="23" rx="6" ry="3" transform="rotate(-45 23 23)" fill="#561224" stroke="#dac9f8" strokeWidth="0.75" />
      <ellipse cx="35" cy="18" rx="5.5" ry="2.4" transform="rotate(-22 35 18)" fill="#3d0c19" stroke="#bfa0f0" strokeWidth="0.65" />
      <ellipse cx="18" cy="35" rx="5.5" ry="2.4" transform="rotate(-68 18 35)" fill="#3d0c19" stroke="#bfa0f0" strokeWidth="0.65" />
      {/* Center stitched rose */}
      <circle cx="19" cy="19" r="5" fill="#4e1021" stroke="#dfd2c4" strokeWidth="0.8" />
      <circle cx="19" cy="19" r="2.2" fill="#8d5bd6" />
      <circle cx="19" cy="19" r="1" fill="#f2e9df" />
      {/* Fine thorn & vine scrolls extending out */}
      <path
        d="M52 10 Q66 2 76 12 Q84 4 92 8"
        stroke="#8c233f"
        strokeWidth="0.9"
        fill="none"
      />
      <path
        d="M10 52 Q2 66 12 76 Q4 84 8 92"
        stroke="#8c233f"
        strokeWidth="0.9"
        fill="none"
      />
      {/* Delicate hanging pearl beads */}
      <circle cx="44" cy="24" r="1.2" fill="#dfd2c4" opacity="0.85" />
      <circle cx="24" cy="44" r="1.2" fill="#dfd2c4" opacity="0.85" />
      <circle cx="64" cy="10" r="1.1" fill="#dac9f8" opacity="0.8" />
      <circle cx="10" cy="64" r="1.1" fill="#dac9f8" opacity="0.8" />
      <circle cx="34" cy="34" r="1.35" fill="#dac9f8" opacity="0.9" />
    </svg>
  );
}

/**
 * Ornate cathedral-arch lace & embroidered filigree halo framing
 * the hero "Feliz Ano Novo" title without blocking the live rainy castle.
 */
export function GothicLaceArchFrame({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 380 280"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Subtle dark lace veil behind the center title for crisp contrast */}
      <path
        d="M34 252 V128 C34 54 114 26 190 12 C266 26 346 54 346 128 V252 Z"
        fill="#08060a"
        fillOpacity="0.34"
      />
      {/* Outer pointed gothic arch line */}
      <path
        d="M28 256 V126 C28 48 112 20 190 6 C268 20 352 48 352 126 V256"
        stroke="#8c233f"
        strokeWidth="1.2"
        opacity="0.72"
      />
      {/* Inner beaded rosary arch */}
      <path
        d="M40 250 V130 C40 58 118 32 190 18 C262 32 340 58 340 130 V250"
        stroke="#dac9f8"
        strokeWidth="0.95"
        strokeDasharray="2 5"
        opacity="0.74"
      />
      {/* Fine double stitch tracery */}
      <path
        d="M48 246 V132 C48 66 122 40 190 27 C258 40 332 66 332 132 V246"
        stroke="#721931"
        strokeWidth="0.75"
        opacity="0.65"
      />
      {/* Apex Gothic Fleur-de-lis & tiny eyelet rosette */}
      <circle cx="190" cy="24" r="9" fill="#290710" stroke="#bfa0f0" strokeWidth="0.9" opacity="0.9" />
      <circle cx="190" cy="24" r="3" fill="#dac9f8" />
      <path
        d="M190 6 L193 15 L190 19 L187 15 Z"
        fill="#f2e9df"
        opacity="0.88"
      />
      <path
        d="M174 24 Q182 18 187 24 Q182 30 174 24 Z"
        fill="#721931"
        stroke="#dfd2c4"
        strokeWidth="0.6"
      />
      <path
        d="M206 24 Q198 18 193 24 Q198 30 206 24 Z"
        fill="#721931"
        stroke="#dfd2c4"
        strokeWidth="0.6"
      />
      {/* Hanging side pearl droplets under the shoulders of the arch */}
      <line x1="68" y1="68" x2="68" y2="86" stroke="#dfd2c4" strokeWidth="0.65" strokeDasharray="1.5 2" opacity="0.65" />
      <circle cx="68" cy="89" r="2" fill="#dac9f8" opacity="0.8" />
      <line x1="312" y1="68" x2="312" y2="86" stroke="#dfd2c4" strokeWidth="0.65" strokeDasharray="1.5 2" opacity="0.65" />
      <circle cx="312" cy="89" r="2" fill="#dac9f8" opacity="0.8" />
      {/* Bottom embroidered lace horizontal seal line */}
      <path
        d="M42 252 Q116 266 190 252 Q264 266 338 252"
        stroke="#bfa0f0"
        strokeWidth="0.8"
        strokeDasharray="2 3"
        opacity="0.62"
      />
      <circle cx="190" cy="252" r="2.2" fill="#f2e9df" opacity="0.8" />
    </svg>
  );
}

/** Delicate centered lace crest flourish placed directly beneath the Hero headline */
export function FiligreeCrestDivider({ className = '' }: { className?: string }) {
  return (
    <svg
      width="220"
      height="24"
      viewBox="0 0 220 24"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M12 12 H76 C84 12 88 5 96 12 C88 19 84 12 76 12"
        stroke="#bfa0f0"
        strokeWidth="0.9"
        opacity="0.78"
      />
      <path
        d="M208 12 H144 C136 12 132 5 124 12 C132 19 136 12 144 12"
        stroke="#bfa0f0"
        strokeWidth="0.9"
        opacity="0.78"
      />
      {/* Stitched pearl dots */}
      <circle cx="28" cy="12" r="1" fill="#dfd2c4" opacity="0.72" />
      <circle cx="48" cy="12" r="1.2" fill="#dac9f8" opacity="0.8" />
      <circle cx="64" cy="12" r="0.9" fill="#dfd2c4" opacity="0.65" />
      <circle cx="156" cy="12" r="0.9" fill="#dfd2c4" opacity="0.65" />
      <circle cx="172" cy="12" r="1.2" fill="#dac9f8" opacity="0.8" />
      <circle cx="192" cy="12" r="1" fill="#dfd2c4" opacity="0.72" />
      {/* Center diamond rosette */}
      <path d="M110 2 L117 12 L110 22 L103 12 Z" fill="#4e1021" stroke="#dfd2c4" strokeWidth="0.9" />
      <circle cx="110" cy="12" r="2.2" fill="#dac9f8" />
    </svg>
  );
}
