import React, { useId } from "react";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  light?: boolean;
}

export default function Logo({ className = "", size = "md", light = false }: LogoProps) {
  const uid = useId().replace(/:/g, "");
  const goldGradId = `logo-gold-${uid}`;
  const goldGlowId = `logo-glow-${uid}`;
  const shadowId = `logo-shadow-${uid}`;

  const sizeMap = {
    sm: "h-10 w-10",
    md: "h-20 w-20",
    lg: "h-36 w-36",
    xl: "h-56 w-56",
  };

  const containerSize = sizeMap[size];

  return (
    <div className={`flex flex-col items-center justify-center text-center ${className}`}>
      <svg
        className={`${containerSize} transition-transform duration-500 hover:scale-105`}
        viewBox="0 0 500 450"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Zain Perfume Logo"
      >
        <defs>
          {/* Metallic Gold Gradient representing the brand palette */}
          <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#B76E79" />
            <stop offset="25%" stopColor="#E8B4A6" />
            <stop offset="50%" stopColor="#B38728" />
            <stop offset="75%" stopColor="#FBF5B7" />
            <stop offset="100%" stopColor="#C97B76" />
          </linearGradient>

          <radialGradient id={goldGlowId} cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" stopColor="#E8B4A6" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#B38728" stopOpacity="0" />
          </radialGradient>

          {/* Subtle drop shadow for the premium luxury feel */}
          <filter id={shadowId} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000" floodOpacity="0.6" />
          </filter>
        </defs>

        {/* Glow behind logo */}
        <circle cx="250" cy="225" r="180" fill={`url(#${goldGlowId})`} />

        {/* The Master Z Structure */}
        <g filter={`url(#${shadowId})`}>
          {/* Serif Top Bar of the Z */}
          <path
            d="M 160 120 
               C 160 120, 150 110, 160 100 
               L 340 100 
               C 350 110, 340 120, 340 120 
               L 330 140 
               L 190 320 
               L 340 320 
               C 340 320, 350 330, 340 340 
               L 160 340 
               C 150 330, 160 320, 160 320 
               L 170 300 
               L 310 120 
               Z"
            fill={`url(#${goldGradId})`}
          />

          {/* Serif Finial curves for elite craftsmanship look */}
          {/* Top Left Serif */}
          <path d="M 160 100 C 145 100, 140 110, 140 120 L 145 120 C 145 112, 150 105, 160 105 Z" fill={`url(#${goldGradId})`} />
          {/* Bottom Right Serif */}
          <path d="M 340 340 C 355 340, 360 330, 360 320 L 355 320 C 355 328, 350 335, 340 335 Z" fill={`url(#${goldGradId})`} />

          {/* Integrated Perfume Bottle Silhouette at the lower center/base of the Z */}
          {/* Bottle body */}
          <path
            d="M 235 295 
               C 235 285, 238 280, 243 277
               L 243 270 
               C 243 268, 245 266, 250 266
               C 255 266, 257 268, 257 270
               L 257 277
               C 262 280, 265 285, 265 295
               L 262 312
               C 262 314, 258 316, 250 316
               C 242 316, 238 314, 238 312
               Z"
            fill="#111111"
            stroke={`url(#${goldGradId})`}
            strokeWidth="3.5"
          />
          {/* Bottle Cap Accent */}
          <rect x="246" y="260" width="8" height="6" rx="1.5" fill={`url(#${goldGradId})`} />

          {/* The Golden Vapour Plume (Stylized Flame) rising and looping gracefully upwards inside the Z */}
          <path
            d="M 250 258 
               C 248 245, 230 235, 235 210
               C 240 185, 268 175, 262 150
               C 258 135, 242 135, 242 125
               C 242 133, 250 142, 252 148
               C 255 158, 250 168, 244 180
               C 235 198, 236 215, 248 232
               C 255 242, 252 250, 250 258 Z"
            fill={`url(#${goldGradId})`}
          />
          
          <path
            d="M 250 254
               C 252 248, 265 244, 268 230
               C 272 212, 252 205, 254 185
               C 255 178, 262 174, 264 168
               C 261 174, 254 178, 252 184
               C 249 198, 265 208, 262 222
               C 260 232, 252 238, 250 254 Z"
            fill={`url(#${goldGradId})`}
            opacity="0.8"
          />
        </g>
      </svg>

      {/* Brand Text Header - "ZAIN" */}
      <h1
        className={`font-serif tracking-[0.25em] font-medium leading-none mt-2 select-none uppercase
          ${size === "sm" ? "text-lg" : ""}
          ${size === "md" ? "text-2xl" : ""}
          ${size === "lg" ? "text-4xl" : ""}
          ${size === "xl" ? "text-5xl" : ""}
          text-transparent bg-clip-text bg-gradient-to-r from-[#C97B76] via-[#E8B4A6] to-[#B76E79]`}
        style={{ fontFamily: "'Cinzel', 'Playfair Display', 'Inter', sans-serif" }}
        id="zain-perfume-brand-name"
      >
        ZAIN
      </h1>

      {/* Slogan Subtitle - "— PERFUME —" */}
      <div className="flex items-center justify-center w-full mt-1.5 opacity-90 select-none">
        <span className="h-[1px] w-5 bg-gradient-to-r from-transparent to-[#B38728]"></span>
        <span
          className={`font-sans tracking-[0.45em] uppercase font-light mx-2 text-transparent bg-clip-text bg-gradient-to-r from-[#E8B4A6] to-[#B76E79]
            ${size === "sm" ? "text-[8px] tracking-[0.3em]" : ""}
            ${size === "md" ? "text-[11px]" : ""}
            ${size === "lg" ? "text-[14px]" : ""}
            ${size === "xl" ? "text-[16px]" : ""}`}
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          PERFUME
        </span>
        <span className="h-[1px] w-5 bg-gradient-to-l from-transparent to-[#B38728]"></span>
      </div>

      {/* Slogan - "The art of invisible luxury." */}
      {size !== "sm" && (
        <p
          className={`italic font-light tracking-wide text-amber-400/80 font-serif mt-2
            ${size === "md" ? "text-[10px]" : ""}
            ${size === "lg" ? "text-xs" : ""}
            ${size === "xl" ? "text-sm" : ""}`}
        >
          &ldquo;The art of invisible luxury.&rdquo;
        </p>
      )}
    </div>
  );
}
