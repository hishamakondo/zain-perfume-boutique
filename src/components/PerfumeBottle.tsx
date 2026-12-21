import React, { useId } from "react";

interface PerfumeBottleProps {
  perfumeId: string;
  name: string;
  collection: string;
}

export default function PerfumeBottle({ perfumeId, name, collection }: PerfumeBottleProps) {
  const uid = useId().replace(/:/g, "");
  const goldGradId = `gold-grad-${uid}`;
  const goldBrightId = `gold-bright-${uid}`;
  const glassLightId = `glass-light-${uid}`;
  const shadowId = `shadow-${uid}`;
  const tealTagGradId = `teal-tag-grad-${uid}`;
  const amberGradId = `amber-grad-${uid}`;
  const liquidGradId = `liquid-grad-${perfumeId}-${uid}`;
  const liquidRadialId = `liquid-radial-${perfumeId}-${uid}`;

  // Determine color theme of liquid, background glow, and tag based on perfume ID
  let tagText = "ZAIN";
  let subtitle = "THE ART OF INVISIBLE LUXURY";
  let stringColor = "#B76E79"; // Gold string default

  // Liquid color stops
  let stop1 = "#3D1D00"; // Deep dark base
  let stop2 = "#C17D23"; // Glowing middle
  let stop3 = "#FFD175"; // Highlight

  if (perfumeId === "royal-oud") {
    tagText = "OUD";
    subtitle = "THE LEGENDARY OUD AL-HIND - TRADITIONAL ATTAR";
    stop1 = "#2C1200";
    stop2 = "#AA6815";
    stop3 = "#F9C35F";
  } else if (perfumeId === "amiri-oud") {
    tagText = "AMIRI";
    subtitle = "DEHN EL OUD AMIRI - ARABIC EXTRAIT";
    stop1 = "#1A0A00";
    stop2 = "#7A4106";
    stop3 = "#E6A847";
  } else if (perfumeId === "imperial-rose") {
    tagText = "ROSE";
    subtitle = "IMPERIAL ROSE - DAMASK & TURKISH BLOOM";
    stop1 = "#300104";
    stop2 = "#8F0816";
    stop3 = "#FF5C70";
  } else if (perfumeId === "golden-saffron") {
    tagText = "SAFFRON";
    subtitle = "GOLDEN SAFFRON - EXOTIC PERSIAN SPICE";
    stop1 = "#3B1E00";
    stop2 = "#B0750B";
    stop3 = "#FFDE75";
  } else if (perfumeId === "midnight-musk") {
    tagText = "MUSK";
    subtitle = "MIDNIGHT MUSK - BLACK MUSK & VELVET";
    stop1 = "#120224";
    stop2 = "#4E128C";
    stop3 = "#AC6BF0";
  } else if (perfumeId === "majestic-sandal") {
    tagText = "SANDAL";
    subtitle = "MAJESTIC SANDALWOOD - MYSORE SERENE";
    stop1 = "#2B1607";
    stop2 = "#A17143";
    stop3 = "#F0CBB0";
  } else if (perfumeId === "ocean-fresh") {
    tagText = "VETIVER";
    subtitle = "THE GLOBAL ESSENCE OF VETIVER - BERGAMOT & MUSK";
    stringColor = "#007D8C"; // Beautiful teal-blue string just like the second uploaded image!
    stop1 = "#001D26";
    stop2 = "#006B78";
    stop3 = "#4FFBE6";
  } else if (perfumeId === "jasmine-velvet") {
    tagText = "JASMINE";
    subtitle = "JASMINE VELVET - SEDUCTIVE WHITE FLORAL";
    stop1 = "#26231A";
    stop2 = "#948460";
    stop3 = "#E6D9B8";
  }

  return (
    <div className="relative w-full max-w-[280px] mx-auto aspect-[4/5] flex items-center justify-center select-none" id={`vector-bottle-container-${perfumeId}`}>
      {/* Background Scent Glow */}
      <div 
        className="absolute inset-0 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-700"
        style={{
          background: `radial-gradient(circle, ${stop3} 0%, transparent 70%)`
        }}
      />

      {/* SVG Canvas */}
      <svg
        viewBox="0 0 400 500"
        className="w-full h-full drop-shadow-[0_20px_35px_rgba(0,0,0,0.85)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Ornate Gold Cap Gradients */}
          <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9A7B36" />
            <stop offset="25%" stopColor="#E8B4A6" />
            <stop offset="50%" stopColor="#C97B76" />
            <stop offset="75%" stopColor="#E8B4A6" />
            <stop offset="100%" stopColor="#B76E79" />
          </linearGradient>

          <linearGradient id={goldBrightId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C97B76" />
            <stop offset="50%" stopColor="#FFF2B2" />
            <stop offset="100%" stopColor="#C97B76" />
          </linearGradient>

          {/* Liquid Gradient */}
          <linearGradient id={liquidGradId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor={stop3} stopOpacity={0.9} />
            <stop offset="50%" stopColor={stop2} stopOpacity={0.8} />
            <stop offset="100%" stopColor={stop1} stopOpacity={0.95} />
          </linearGradient>

          {/* Scent Liquid Ambient Inner Radial Glow */}
          <radialGradient id={liquidRadialId} cx="50%" cy="60%" r="55%">
            <stop offset="0%" stopColor={stop3} stopOpacity={0.85} />
            <stop offset="60%" stopColor={stop2} stopOpacity={0.4} />
            <stop offset="100%" stopColor={stop1} stopOpacity={0.95} />
          </radialGradient>

          {/* Glass Side Highlights */}
          <linearGradient id={glassLightId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.4} />
            <stop offset="15%" stopColor="#FFFFFF" stopOpacity={0.05} />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.0} />
            <stop offset="85%" stopColor="#FFFFFF" stopOpacity={0.05} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0.4} />
          </linearGradient>

          {/* Soft Shadow Filter for depth */}
          <filter id={shadowId} x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000000" floodOpacity="0.6" />
          </filter>

          {/* Teal tag gradient for Ocean Fresh (Vetiver) */}
          <linearGradient id={tealTagGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#006C7A" />
            <stop offset="50%" stopColor="#004652" />
            <stop offset="100%" stopColor="#002D36" />
          </linearGradient>

          {/* Glowing amber crystals gradient for base decoration */}
          <linearGradient id={amberGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF0B3" />
            <stop offset="35%" stopColor="#FF9F1A" />
            <stop offset="100%" stopColor="#9E4F00" />
          </linearGradient>
        </defs>

        {/* 1. BOTTLE SHADOW & GLOW BASE */}
        <ellipse cx="200" cy="460" rx="90" ry="12" fill="#000000" filter={`url(#${shadowId})`} opacity="0.8" />

        {/* 2. LIQUID INNER BODY (Renders inside bottle body) */}
        {/* Drawn slightly smaller than glass outline to sit perfectly inside */}
        <path
          d="M 163 185 L 237 185 L 285 233 L 285 397 L 237 445 L 163 445 L 115 397 L 115 233 Z"
          fill={`url(#${liquidRadialId})`}
        />
        {/* Darkening bottom liquid edge for depth */}
        <path
          d="M 115 397 L 163 445 L 237 445 L 285 397 L 275 397 L 232 435 L 168 435 L 125 397 Z"
          fill="#000000"
          opacity="0.35"
        />

        {/* 3. OCTAGONAL CRYSTAL GLASS REFLECTIONS (The Facet Cuts) */}
        {/* Left Side Facet */}
        <polygon points="115,233 115,397 160,375 160,255" fill={`url(#${glassLightId})`} opacity="0.15" />
        {/* Right Side Facet */}
        <polygon points="285,233 285,397 240,375 240,255" fill={`url(#${glassLightId})`} opacity="0.15" />
        {/* Top Slanted Shoulder Facets */}
        <polygon points="163,185 115,233 160,255 200,210" fill="#FFFFFF" opacity="0.08" />
        <polygon points="237,185 285,233 240,255 200,210" fill="#FFFFFF" opacity="0.08" />
        {/* Bottom Slanted Base Facets */}
        <polygon points="115,397 163,445 200,410 160,375" fill="#FFFFFF" opacity="0.05" />
        <polygon points="285,397 237,445 200,410 240,375" fill="#FFFFFF" opacity="0.05" />

        {/* Glass vertical lines to separate facets */}
        <path
          d="M 163 185 L 160 255 L 160 375 L 163 445 M 237 185 L 240 255 L 240 375 L 237 445 M 200 210 L 200 410"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          opacity="0.12"
        />

        {/* Outer Heavy Lead-Crystal Glass Contour Outline */}
        <path
          d="M 160 180 L 240 180 L 290 230 L 290 400 L 240 450 L 160 450 L 110 400 L 110 230 Z"
          stroke={`url(#${goldGradId})`}
          strokeWidth="4"
          opacity="0.45"
        />
        <path
          d="M 160 180 L 240 180 L 290 230 L 290 400 L 240 450 L 160 450 L 110 400 L 110 230 Z"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          opacity="0.15"
        />

        {/* 4. GOLDEN SHIELD LOGO BADGE (Centered on front) */}
        <g filter={`url(#${shadowId})`}>
          {/* Outer Shield Shape */}
          <path
            d="M 170 270 C 170 270 200 262 200 262 C 200 262 230 270 230 270 C 230 270 232 315 200 338 C 168 315 170 270 170 270 Z"
            fill={`url(#${goldBrightId})`}
            stroke="#6B4F1A"
            strokeWidth="1.5"
          />
          {/* Inner dark center for high contrast logo */}
          <path
            d="M 175 274 C 175 274 200 268 200 268 C 200 268 225 274 225 274 C 225 274 227 310 200 330 C 173 310 175 274 175 274 Z"
            fill="#0F0C08"
            stroke={`url(#${goldGradId})`}
            strokeWidth="1"
          />
          
          {/* Stylized Majestic gold "Z" */}
          <text
            x="200"
            y="302"
            fontFamily="'Playfair Display', 'Georgia', serif"
            fontSize="26"
            fontWeight="bold"
            fill={`url(#${goldBrightId})`}
            textAnchor="middle"
          >
            Z
          </text>
          
          {/* Brand "ZAIN" */}
          <text
            x="200"
            y="314"
            fontFamily="'Inter', sans-serif"
            fontSize="7.5"
            fontWeight="bold"
            letterSpacing="3.5"
            fill="#EED690"
            textAnchor="middle"
          >
            ZAIN
          </text>
          
          {/* Perfume title bottom subtitle line */}
          <line x1="185" y1="319" x2="215" y2="319" stroke={`url(#${goldGradId})`} strokeWidth="0.5" opacity="0.6" />
          <text
            x="200"
            y="325"
            fontFamily="'Inter', sans-serif"
            fontSize="5.5"
            letterSpacing="1.2"
            fill="#EED690"
            opacity="0.8"
            textAnchor="middle"
          >
            PERFUME
          </text>
        </g>

        {/* Tiny custom descriptor printed below badge for realistic label */}
        <text
          x="200"
          y="370"
          fontFamily="'Inter', sans-serif"
          fontSize="4.8"
          fontWeight="semibold"
          letterSpacing="0.8"
          fill="#D6C19D"
          opacity="0.7"
          textAnchor="middle"
        >
          {subtitle}
        </text>

        {/* 5. GOLD COLLAR & THREAD ON NECK */}
        <rect x="180" y="154" width="40" height="26" fill={`url(#${goldGradId})`} rx="2" stroke="#6B4F1A" strokeWidth="0.5" />
        {/* Horizontal threads / rings for structural realistic neck */}
        <line x1="180" y1="160" x2="220" y2="160" stroke="#C97B76" strokeWidth="1" />
        <line x1="180" y1="166" x2="220" y2="166" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.3" />
        <line x1="180" y1="172" x2="220" y2="172" stroke="#C97B76" strokeWidth="1" />

        {/* String wrapper details wrapped around neck (wrapped cord) */}
        <rect x="182" y="161" width="36" height="6" fill={stringColor} rx="1" opacity={perfumeId === "ocean-fresh" ? 1.0 : 0.4} />

        {/* 6. ORNATE FLAME-CROWN CAP (Matches uploaded image crown & flame perfectly!) */}
        <g filter={`url(#${shadowId})`}>
          {/* Base of crown rim */}
          <path
            d="M 170 154 L 230 154 C 235 154 238 148 238 143 C 238 135 230 135 230 135 L 170 135 C 170 135 162 135 162 143 C 162 148 165 154 170 154 Z"
            fill={`url(#${goldBrightId})`}
            stroke="#6B4F1A"
            strokeWidth="0.7"
          />

          {/* Intricate Crown ridges / scalloped edge curves */}
          <path
            d="M 164 135 C 168 120 180 115 180 115 C 180 115 190 125 200 115 C 210 125 220 115 220 115 C 220 115 232 120 236 135 Z"
            fill={`url(#${goldGradId})`}
            stroke="#6B4F1A"
            strokeWidth="0.7"
          />
          {/* Inner vertical gold highlight ribs for crown columns */}
          <path d="M 174 152 L 178 135 M 187 153 L 189 131 M 200 154 L 200 129 M 213 153 L 211 131 M 226 152 L 222 135" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.45" />

          {/* Golden Flame Spire climbing upwards from the center of crown */}
          {/* Anchored at (188, 115) to (212, 115), with dynamic curves reaching peak at (200, 48) */}
          <path
            d="M 188 115 C 175 102 184 75 188 68 C 192 61 196 55 200 48 C 204 55 208 61 212 68 C 216 75 225 102 212 115 C 205 120 195 120 188 115 Z"
            fill={`url(#${goldBrightId})`}
            stroke="#6B4F1A"
            strokeWidth="0.8"
          />
          {/* Flame detailed carving line inside */}
          <path
            d="M 194 110 C 187 95 196 75 200 62 C 204 75 213 95 206 110 Z"
            fill={`url(#${goldGradId})`}
            opacity="0.8"
          />
          <path
            d="M 200 105 L 200 70"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.4"
          />
        </g>

        {/* 7. HANGING LABEL TAG (attached to neck, hanging off right shoulder) */}
        <g filter={`url(#${shadowId})`}>
          {/* The string cord draped from neck to tag */}
          <path
            d="M 218 166 C 240 166 260 185 272 205 C 275 210 272 215 270 218"
            stroke={stringColor}
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="270" cy="218" r="2.5" fill={`url(#${goldGradId})`} stroke="#6B4F1A" strokeWidth="0.5" />

          {/* Slanted Gold or Teal Rectangular Tag */}
          {/* Rotated slanted coords centered around (280, 240) */}
          <g transform="rotate(22, 275, 235)">
            <rect
              x="260"
              y="218"
              width="45"
              height="20"
              rx="2"
              fill={perfumeId === "ocean-fresh" ? `url(#${tealTagGradId})` : `url(#${goldGradId})`}
              stroke={perfumeId === "ocean-fresh" ? "#003A45" : "#6B4F1A"}
              strokeWidth="0.7"
            />
            {/* Hanging hole */}
            <circle cx="265" cy="228" r="1.8" fill="#120D08" stroke={perfumeId === "ocean-fresh" ? "#003A45" : "#6B4F1A"} strokeWidth="0.5" />
            
            {/* Tag label text (e.g., OUD, VETIVER) */}
            <text
              x="284"
              y="231"
              fontFamily="'Playfair Display', 'Georgia', serif"
              fontSize="7.5"
              fontWeight="bold"
              letterSpacing="0.5"
              fill={perfumeId === "ocean-fresh" ? "#E0FDFB" : "#2E200B"}
              textAnchor="middle"
            >
              {tagText}
            </text>
          </g>
        </g>

        {/* Decorative elements at base (wood logs and amber stones) for midnight-musk (the Dark Amber & Myrrh look-alike) */}
        {perfumeId === "midnight-musk" && (
          <g opacity="0.95">
            {/* Wooden log on the left side of base */}
            <path
              d="M 70 460 C 90 445 120 440 145 448 C 130 458 100 462 70 460 Z"
              fill="#3A2010"
              stroke="#1C0F08"
              strokeWidth="0.8"
            />
            <path
              d="M 75 461 C 90 450 115 446 135 452 C 120 459 95 463 75 461 Z"
              fill="#4E2B16"
              opacity="0.5"
            />
            {/* Bark lines */}
            <path d="M 85 457 C 100 452 120 451 130 454" stroke="#251307" strokeWidth="0.8" />
            <path d="M 95 459 C 105 455 115 455 125 457" stroke="#251307" strokeWidth="0.8" />
            
            {/* Wood log on the right side of base */}
            <path
              d="M 255 448 C 280 440 310 445 330 460 C 300 462 270 458 255 448 Z"
              fill="#422512"
              stroke="#1D1008"
              strokeWidth="0.8"
            />
            {/* Wood log cut end (circular rings) */}
            <ellipse cx="255" cy="448" rx="4" ry="7" fill="#5F3A1E" stroke="#1D1008" strokeWidth="0.5" />
            <ellipse cx="255" cy="448" rx="2" ry="4.5" fill="none" stroke="#2D190C" strokeWidth="0.5" />
            
            {/* Glowing amber stones/resins at the base */}
            {/* Amber stone 1 (Left) */}
            <polygon
              points="145,455 158,450 168,458 155,463 143,460"
              fill={`url(#${amberGradId})`}
              stroke="#5C3405"
              strokeWidth="0.5"
            />
            {/* Amber stone 2 (Center-right) */}
            <polygon
              points="235,462 248,457 254,463 242,467 232,465"
              fill={`url(#${amberGradId})`}
              stroke="#5C3405"
              strokeWidth="0.5"
            />
            {/* Amber stone 3 (Small highlight) */}
            <polygon
              points="220,465 227,461 231,466 224,469"
              fill={`url(#${amberGradId})`}
              stroke="#5C3405"
              strokeWidth="0.4"
            />
            {/* Amber stone 4 (Far left) */}
            <polygon
              points="100,463 108,459 114,464 106,467"
              fill={`url(#${amberGradId})`}
              stroke="#5C3405"
              strokeWidth="0.4"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
