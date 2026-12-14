export function SatinRibbonBow({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 120"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <defs>
        <linearGradient id="bowLoopLeft" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbe3ea" />
          <stop offset="45%" stopColor="#f2b8c7" />
          <stop offset="100%" stopColor="#df8fa4" />
        </linearGradient>
        <linearGradient id="bowLoopRight" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fbe3ea" />
          <stop offset="45%" stopColor="#f2b8c7" />
          <stop offset="100%" stopColor="#df8fa4" />
        </linearGradient>
        <linearGradient id="bowTail" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#e89cb0" />
          <stop offset="60%" stopColor="#f6cdd8" />
          <stop offset="100%" stopColor="#fce9ef" />
        </linearGradient>
        <linearGradient id="bowKnot" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f9d3de" />
          <stop offset="55%" stopColor="#ea9fb3" />
          <stop offset="100%" stopColor="#d67f96" />
        </linearGradient>
        <filter id="bowShadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="4"
            floodColor="#7c3b50"
            floodOpacity="0.18"
          />
        </filter>
      </defs>

      <g filter="url(#bowShadow)">
        {/* Flowing ribbon tails */}
        <path
          d="M148 56 C125 74, 96 90, 64 106 L80 113 C112 97, 137 82, 156 64 Z"
          fill="url(#bowTail)"
          stroke="#d5879c"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M172 56 C195 74, 224 90, 256 106 L240 113 C208 97, 183 82, 164 64 Z"
          fill="url(#bowTail)"
          stroke="#d5879c"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Inner back folds */}
        <path
          d="M150 48 C118 28, 72 20, 56 38 C46 49, 64 66, 108 62 C128 60, 142 54, 152 52 Z"
          fill="#e293a8"
          opacity="0.7"
        />
        <path
          d="M170 48 C202 28, 248 20, 264 38 C274 49, 256 66, 212 62 C192 60, 178 54, 168 52 Z"
          fill="#e293a8"
          opacity="0.7"
        />

        {/* Left satin loop */}
        <path
          d="M150 44 C122 14, 58 8, 44 26 C34 40, 48 64, 92 64 C118 64, 138 56, 152 50 Z"
          fill="url(#bowLoopLeft)"
          stroke="#d4849a"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Left silk highlight crease */}
        <path
          d="M66 30 C84 22, 118 26, 144 45"
          stroke="#fff4f7"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M84 52 C106 52, 128 49, 146 47"
          stroke="#c9728a"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Right satin loop */}
        <path
          d="M170 44 C198 14, 262 8, 276 26 C286 40, 272 64, 228 64 C202 64, 182 56, 168 50 Z"
          fill="url(#bowLoopRight)"
          stroke="#d4849a"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Right silk highlight crease */}
        <path
          d="M254 30 C236 22, 202 26, 176 45"
          stroke="#fff4f7"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M236 52 C214 52, 192 49, 174 47"
          stroke="#c9728a"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Center ribbon knot */}
        <rect
          x="145"
          y="34"
          width="30"
          height="26"
          rx="10"
          fill="url(#bowKnot)"
          stroke="#cf7c93"
          strokeWidth="1.4"
        />
        <path
          d="M151 40 C157 38, 163 38, 169 40"
          stroke="#fff4f7"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.8"
        />
      </g>
    </svg>
  );
}

export function RoseFlourish({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 38"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <path
        d="M160 22 C146 22, 134 14, 114 14 C94 14, 80 26, 56 24 C42 23, 34 15, 42 9 C48 5, 58 9, 55 15"
        stroke="#c68e9e"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M160 22 C174 22, 186 14, 206 14 C226 14, 240 26, 264 24 C278 23, 286 15, 278 9 C272 5, 262 9, 265 15"
        stroke="#c68e9e"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M126 18 C114 27, 96 29, 78 26"
        stroke="#d5a3b2"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M194 18 C206 27, 224 29, 242 26"
        stroke="#d5a3b2"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M150 28 C154 34, 166 34, 170 28"
        stroke="#c68e9e"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="160" cy="18" r="2.6" fill="#c68e9e" />
      <path
        d="M32 22 L12 16 M30 24 L10 25 M34 26 L18 32"
        stroke="#d5a3b2"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M288 22 L308 16 M290 24 L310 25 M286 26 L302 32"
        stroke="#d5a3b2"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WatercolorButterfly({
  className = '',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 180 180"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <defs>
        <radialGradient id="wingGrad" cx="45%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#f8d8e2" stopOpacity="0.52" />
          <stop offset="65%" stopColor="#f0bdcc" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#e59fb3" stopOpacity="0.06" />
        </radialGradient>
      </defs>
      <g transform="rotate(-22 90 90)">
        <path
          d="M90 82 C62 36, 16 32, 20 74 C24 102, 58 104, 86 92 Z"
          fill="url(#wingGrad)"
          stroke="#e5b4c3"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <path
          d="M90 82 C118 36, 164 32, 160 74 C156 102, 122 104, 94 92 Z"
          fill="url(#wingGrad)"
          stroke="#e5b4c3"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <path
          d="M88 94 C58 102, 42 134, 62 146 C78 154, 88 128, 90 102 Z"
          fill="url(#wingGrad)"
          stroke="#e5b4c3"
          strokeOpacity="0.4"
          strokeWidth="1.1"
        />
        <path
          d="M92 94 C122 102, 138 134, 118 146 C102 154, 92 128, 90 102 Z"
          fill="url(#wingGrad)"
          stroke="#e5b4c3"
          strokeOpacity="0.4"
          strokeWidth="1.1"
        />
        <ellipse
          cx="90"
          cy="94"
          rx="3"
          ry="20"
          fill="#c78f9f"
          fillOpacity="0.45"
        />
        <path
          d="M89 75 C84 62, 78 56, 72 54 M91 75 C96 62, 102 56, 108 54"
          stroke="#c78f9f"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function ArchedDateEmblem() {
  return (
    <div className="mx-auto w-full max-w-[330px] select-none">
      <svg viewBox="0 0 340 184" className="h-auto w-full" role="img" aria-label="Sunday, December 27, 2026, 9:30 to 11:15 AM">
        <defs>
          <path id="topDateArc" d="M 86 78 A 84 68 0 0 1 254 78" />
          <path id="bottomDateArc" d="M 90 112 A 80 56 0 0 0 250 112" />
        </defs>

        {/* Curved "december" */}
        <text
          fill="#5a1a33"
          fontSize="24"
          fontWeight="700"
          letterSpacing="1.5"
          fontFamily="Georgia, 'Times New Roman', serif"
        >
          <textPath href="#topDateArc" startOffset="50%" textAnchor="middle">
            december
          </textPath>
        </text>

        {/* Left wing: SUNDAY */}
        <line x1="8" y1="74" x2="116" y2="74" stroke="#5a1a33" strokeWidth="1.6" />
        <text
          x="62"
          y="102"
          textAnchor="middle"
          fill="#b88495"
          fontSize="17.5"
          fontWeight="700"
          letterSpacing="1.5"
          fontFamily="Quicksand, sans-serif"
        >
          SUNDAY
        </text>
        <line x1="8" y1="118" x2="116" y2="118" stroke="#5a1a33" strokeWidth="1.6" />

        {/* Center date numeral: 27 */}
        <text
          x="170"
          y="114"
          textAnchor="middle"
          fill="#cc92a3"
          stroke="#5a1a33"
          strokeWidth="1.8"
          paintOrder="stroke fill"
          fontSize="62"
          fontWeight="700"
          fontFamily="Georgia, 'Times New Roman', serif"
        >
          27
        </text>

        {/* Right wing: 9h30-11h15 AM */}
        <line x1="224" y1="74" x2="332" y2="74" stroke="#5a1a33" strokeWidth="1.6" />
        <text
          x="278"
          y="100.5"
          textAnchor="middle"
          fill="#b88495"
          fontSize="14"
          fontWeight="700"
          letterSpacing="0.2"
          fontFamily="Quicksand, sans-serif"
        >
          9h30-11h15 AM
        </text>
        <line x1="224" y1="118" x2="332" y2="118" stroke="#5a1a33" strokeWidth="1.6" />

        {/* Curved "--2026--" */}
        <text
          fill="#5a1a33"
          fontSize="22"
          fontWeight="700"
          letterSpacing="1.5"
          fontFamily="Georgia, 'Times New Roman', serif"
        >
          <textPath href="#bottomDateArc" startOffset="50%" textAnchor="middle">
            --2026--
          </textPath>
        </text>
      </svg>
    </div>
  );
}
