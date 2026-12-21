import React, { useId } from "react";

interface PerfumeBottleProps {
  perfumeId: string;
  name: string;
  collection: string;
}

const ELIXIR_PALETTES: Record<
  string,
  { top: string; mid: string; deep: string; cap: string; capShade: string; labelNote: string }
> = {
  "royal-oud": {
    top: "#E6B86A",
    mid: "#B87A2B",
    deep: "#6D3F11",
    cap: "#C9A572",
    capShade: "#8F6A3F",
    labelNote: "OUD AL-HIND",
  },
  "amiri-oud": {
    top: "#C98D49",
    mid: "#7D4618",
    deep: "#3B1E08",
    cap: "#B69161",
    capShade: "#755530",
    labelNote: "DEHN EL OUD",
  },
  "imperial-rose": {
    top: "#F2C4C8",
    mid: "#C97E88",
    deep: "#8C4A52",
    cap: "#D5A79C",
    capShade: "#A27167",
    labelNote: "TAIF ROSE",
  },
  "golden-saffron": {
    top: "#F2D791",
    mid: "#C99639",
    deep: "#8A5E14",
    cap: "#CFB07A",
    capShade: "#967642",
    labelNote: "PERSIAN SPICE",
  },
  "midnight-musk": {
    top: "#C6B8D6",
    mid: "#7D6794",
    deep: "#423254",
    cap: "#B8AFA6",
    capShade: "#7D736B",
    labelNote: "BLACK MUSK",
  },
  "majestic-sandal": {
    top: "#E8D0B9",
    mid: "#B8906D",
    deep: "#78553A",
    cap: "#C5A88C",
    capShade: "#8B6E54",
    labelNote: "MYSORE WOOD",
  },
  "ocean-fresh": {
    top: "#CBE8E4",
    mid: "#78B2AD",
    deep: "#3A7270",
    cap: "#C9D1D0",
    capShade: "#8E9998",
    labelNote: "SEA VETIVER",
  },
  "jasmine-velvet": {
    top: "#ECE6CE",
    mid: "#C8BA92",
    deep: "#8A7B56",
    cap: "#D0C09B",
    capShade: "#978663",
    labelNote: "WHITE FLORAL",
  },
};

export default function PerfumeBottle({ perfumeId, name, collection }: PerfumeBottleProps) {
  const uid = useId().replace(/:/g, "");
  const palette = ELIXIR_PALETTES[perfumeId] ?? ELIXIR_PALETTES["golden-saffron"];

  const elixirId = `elixir-${uid}`;
  const glassSheenId = `glass-${uid}`;
  const capGradId = `cap-${uid}`;
  const plinthShadowId = `shadow-${uid}`;

  return (
    <div
      className="relative w-full h-full flex items-center justify-center select-none"
      id={`vector-bottle-container-${perfumeId}`}
    >
      <svg
        viewBox="0 0 320 340"
        className="w-full h-full max-w-[230px] max-h-[245px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`${name} — ${collection} bottle`}
      >
        <defs>
          <linearGradient id={elixirId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor={palette.top} stopOpacity="0.82" />
            <stop offset="55%" stopColor={palette.mid} stopOpacity="0.88" />
            <stop offset="100%" stopColor={palette.deep} stopOpacity="0.94" />
          </linearGradient>

          <linearGradient id={glassSheenId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="16%" stopColor="#FFFFFF" stopOpacity="0.12" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="84%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.45" />
          </linearGradient>

          <linearGradient id={capGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={palette.capShade} />
            <stop offset="32%" stopColor={palette.cap} />
            <stop offset="52%" stopColor="#F5ECE1" stopOpacity="0.92" />
            <stop offset="78%" stopColor={palette.cap} />
            <stop offset="100%" stopColor={palette.capShade} />
          </linearGradient>

          <radialGradient id={plinthShadowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#3B312A" stopOpacity="0.18" />
            <stop offset="70%" stopColor="#3B312A" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#3B312A" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft warm travertine contact shadow */}
        <ellipse cx="160" cy="296" rx="88" ry="12" fill={`url(#${plinthShadowId})`} />

        {/* Subtle minimalist plinth shelf edge */}
        <line x1="56" y1="296" x2="264" y2="296" stroke="#D8CEC2" strokeWidth="1" />

        {/* Outer crystal glass body */}
        <rect
          x="84"
          y="108"
          width="152"
          height="184"
          rx="18"
          fill="#FFFFFF"
          fillOpacity="0.52"
          stroke="#CFC4B6"
          strokeWidth="1.2"
        />

        {/* Thick glass bottom cushion */}
        <rect
          x="90"
          y="266"
          width="140"
          height="20"
          rx="9"
          fill="#FFFFFF"
          fillOpacity="0.55"
        />

        {/* Inner tinted fragrance elixir */}
        <rect
          x="94"
          y="134"
          width="132"
          height="142"
          rx="11"
          fill={`url(#${elixirId})`}
        />

        {/* Delicate liquid meniscus line */}
        <path
          d="M 96 138 Q 160 144 224 138"
          stroke="#FFFFFF"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          fill="none"
        />

        {/* Left & right vertical glass refraction bevels */}
        <rect
          x="84"
          y="108"
          width="152"
          height="184"
          rx="18"
          fill={`url(#${glassSheenId})`}
        />
        <line
          x1="102"
          y1="120"
          x2="102"
          y2="280"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="218"
          y1="120"
          x2="218"
          y2="280"
          stroke="#FFFFFF"
          strokeOpacity="0.28"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Glass neck & collar */}
        <rect
          x="138"
          y="88"
          width="44"
          height="20"
          fill="#EAE2D7"
          stroke="#CFC4B6"
          strokeWidth="1"
        />
        <rect
          x="132"
          y="83"
          width="56"
          height="9"
          rx="2"
          fill={`url(#${capGradId})`}
        />

        {/* Sculpted brushed-brass cylindrical cap */}
        <rect
          x="126"
          y="40"
          width="68"
          height="43"
          rx="6"
          fill={`url(#${capGradId})`}
          stroke="#A89882"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
        <line
          x1="126"
          y1="47"
          x2="194"
          y2="47"
          stroke="#FFFFFF"
          strokeOpacity="0.4"
          strokeWidth="1"
        />

        {/* Minimal warm-ivory apothecary front label */}
        <rect
          x="114"
          y="162"
          width="92"
          height="84"
          rx="3"
          fill="#FAF7F2"
          stroke="#D8CEC2"
          strokeWidth="1"
        />
        <rect
          x="119"
          y="167"
          width="82"
          height="74"
          rx="2"
          fill="none"
          stroke="#E4DCD0"
          strokeWidth="0.8"
        />

        {/* Label typography */}
        <text
          x="160"
          y="188"
          textAnchor="middle"
          fill="#1C1917"
          fontSize="13"
          fontWeight="600"
          letterSpacing="3.8"
          fontFamily="'Cormorant Garamond', Georgia, serif"
        >
          ZAIN
        </text>
        <line x1="142" y1="196" x2="178" y2="196" stroke="#8C4A52" strokeWidth="0.7" strokeOpacity="0.7" />
        <text
          x="160"
          y="214"
          textAnchor="middle"
          fill="#1C1917"
          fontSize="7.4"
          fontWeight="600"
          letterSpacing="1.1"
          fontFamily="'Plus Jakarta Sans', Inter, sans-serif"
        >
          {palette.labelNote}
        </text>
        <text
          x="160"
          y="229"
          textAnchor="middle"
          fill="#786D64"
          fontSize="6.1"
          letterSpacing="1.4"
          fontFamily="'Plus Jakarta Sans', Inter, sans-serif"
        >
          PURE ATTAR
        </text>
      </svg>
    </div>
  );
}
