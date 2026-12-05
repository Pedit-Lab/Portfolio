import React from 'react';

/**
 * Inline animated version of /visuals/technology-sculpture.svg.
 * Preserves the exact geometry, gradients, filters, and proportions while
 * enabling GPU-composited choreographed entrance and subtle ambient float.
 */
export const HeroSculpture: React.FC = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 900 800"
      width={900}
      height={800}
      role="img"
      aria-label="PEDIT Lab Cybernetic Hardware & Cloud Ecosystem"
      className="hero-sculpture-svg"
    >
      <defs>
        <linearGradient id="hs-top" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#cdfaff" />
          <stop offset=".35" stopColor="#52cdec" />
          <stop offset="1" stopColor="#1856c6" />
        </linearGradient>
        <linearGradient id="hs-left" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#286cb5" />
          <stop offset="1" stopColor="#092347" />
        </linearGradient>
        <linearGradient id="hs-right" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#57e8ff" stopOpacity=".85" />
          <stop offset="1" stopColor="#244bdb" stopOpacity=".2" />
        </linearGradient>
        <linearGradient id="hs-pane" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#244166" stopOpacity=".98" />
          <stop offset="1" stopColor="#08182c" />
        </linearGradient>
        <radialGradient id="hs-halo">
          <stop stopColor="#1483ea" stopOpacity=".35" />
          <stop offset="1" stopColor="#071323" stopOpacity="0" />
        </radialGradient>
        <filter id="hs-shadow" x="-40%" y="-40%" width="180%" height="200%">
          <feDropShadow dx="0" dy="22" stdDeviation="20" floodColor="#010811" floodOpacity=".5" />
        </filter>
        <pattern id="hs-grid" width="42" height="42" patternUnits="userSpaceOnUse">
          <path d="M42 0H0V42" fill="none" stroke="#63a9d3" strokeOpacity=".09" />
        </pattern>

        {/* Masks for outward stroke-dashoffset draw on the dashed connector lines */}
        <mask id="hs-connector-mask">
          <path
            d="M349 469L180 570L90 520"
            pathLength={1}
            stroke="#ffffff"
            strokeWidth="8"
            fill="none"
            className="hs-connector-draw hs-connector-draw-1"
          />
          <path
            d="M621 469L731 533L819 480"
            pathLength={1}
            stroke="#ffffff"
            strokeWidth="8"
            fill="none"
            className="hs-connector-draw hs-connector-draw-2"
          />
          <path
            d="M445 193V116L553 58"
            pathLength={1}
            stroke="#ffffff"
            strokeWidth="8"
            fill="none"
            className="hs-connector-draw hs-connector-draw-3"
          />
        </mask>
      </defs>

      {/* Ambient Halo & Isometric Base Grid (280ms) */}
      <g className="hs-base-fade">
        <ellipse cx="480" cy="420" rx="420" ry="350" fill="url(#hs-halo)" />
        <path d="M75 515L460 720L833 507L446 302Z" stroke="#25608c" strokeWidth="1" fill="url(#hs-grid)" />
      </g>

      {/* Circular Orbit Rings (520ms, scale 0.9 -> 1) */}
      <g transform="translate(40 140) rotate(-18 430 260)">
        <g className="hs-orbit-rings">
          <ellipse cx="430" cy="280" rx="380" ry="170" fill="none" stroke="#3978ba" strokeOpacity=".4" />
          <ellipse cx="430" cy="280" rx="310" ry="125" fill="none" stroke="#3978ba" strokeDasharray="3 12" />
        </g>
      </g>

      {/* Central Isometric Stack Layer 1 — Bottom Plate (280ms) */}
      <g className="hs-stack-layer hs-stack-1" filter="url(#hs-shadow)">
        <path d="M275 470l175 -87.5l175 87.5l-175 87.5Z" stroke="#8aeafa" strokeWidth="1" fill="url(#hs-top)" />
        <path d="M275 470v30l175 87.5v-30Z" stroke="#2e81ba" strokeWidth="1" fill="url(#hs-left)" />
        <path d="M450 557.5l175 -87.5v30l-175 87.5Z" stroke="#59cfee" strokeWidth="1" fill="url(#hs-right)" />
      </g>

      {/* Central Isometric Stack Layer 2 — Middle Plate (340ms) */}
      <g className="hs-stack-layer hs-stack-2" filter="url(#hs-shadow)">
        <path d="M275 406l175 -87.5l175 87.5l-175 87.5Z" stroke="#8aeafa" strokeWidth="1" fill="url(#hs-top)" />
        <path d="M275 406v30l175 87.5v-30Z" stroke="#2e81ba" strokeWidth="1" fill="url(#hs-left)" />
        <path d="M450 493.5l175 -87.5v30l-175 87.5Z" stroke="#59cfee" strokeWidth="1" fill="url(#hs-right)" />
      </g>

      {/* Central Isometric Stack Layer 3 — Upper Plate (400ms) */}
      <g className="hs-stack-layer hs-stack-3" filter="url(#hs-shadow)">
        <path d="M275 342l175 -87.5l175 87.5l-175 87.5Z" stroke="#8aeafa" strokeWidth="1" fill="url(#hs-top)" />
        <path d="M275 342v30l175 87.5v-30Z" stroke="#2e81ba" strokeWidth="1" fill="url(#hs-left)" />
        <path d="M450 429.5l175 -87.5v30l-175 87.5Z" stroke="#59cfee" strokeWidth="1" fill="url(#hs-right)" />
      </g>

      {/* Central Isometric Stack Layer 4 — Top Glowing Blue Cube (460ms + subtle ambient float) */}
      <g className="hs-stack-layer hs-stack-4">
        <g className="hs-ambient-float hs-float-cube">
          <g filter="url(#hs-shadow)">
            <path d="M347 245l103 -51.5l103 51.5l-103 51.5Z" stroke="#8aeafa" strokeWidth="1" fill="url(#hs-top)" />
            <path d="M347 245v135l103 51.5v-135Z" stroke="#2e81ba" strokeWidth="1" fill="url(#hs-left)" />
            <path d="M450 296.5l103 -51.5v135l-103 51.5Z" stroke="#59cfee" strokeWidth="1" fill="url(#hs-right)" />
          </g>
          <path d="M450 257v106m-28-90v79m56-79v79" stroke="#b8fcff" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      </g>

      {/* Dashed SVG Connector Lines drawing outward (520ms) */}
      <g mask="url(#hs-connector-mask)">
        <path
          d="M349 469L180 570L90 520M621 469L731 533L819 480M445 193V116L553 58"
          stroke="#47c8fa"
          strokeWidth="2"
          fill="none"
          strokeDasharray="7 8"
        />
      </g>

      {/* Connector Endpoint Nodes */}
      <g className="hs-connector-nodes">
        <circle cx="90" cy="520" r="6" fill="#77eeff" />
        <circle cx="90" cy="520" r="13" fill="none" stroke="#77eeff" strokeOpacity=".3" />
        <circle cx="819" cy="480" r="6" fill="#77eeff" />
        <circle cx="819" cy="480" r="13" fill="none" stroke="#77eeff" strokeOpacity=".3" />
        <circle cx="553" cy="58" r="6" fill="#77eeff" />
        <circle cx="553" cy="58" r="13" fill="none" stroke="#77eeff" strokeOpacity=".3" />
        <circle cx="180" cy="570" r="6" fill="#77eeff" />
        <circle cx="180" cy="570" r="13" fill="none" stroke="#77eeff" strokeOpacity=".3" />
      </g>

      {/* Satellite Card 1 (Clockwise #1 — 620ms): Bar Chart Glass Card */}
      <g transform="translate(50 217) rotate(-9)">
        <g className="hs-satellite hs-sat-1">
          <g className="hs-ambient-float hs-float-sat-1" filter="url(#hs-shadow)">
            <rect x="0" y="0" width="228" height="158" rx="16" fill="url(#hs-pane)" stroke="#467ba0" />
            <rect x="17" y="18" width="39" height="6" rx="3" fill="#50dbec" />
            <rect x="22" y="99" width="15" height="33" rx="4" fill="#52cddd" className="hs-bar hs-bar-1" />
            <rect x="49" y="84" width="15" height="48" rx="4" fill="#28759f" className="hs-bar hs-bar-2" />
            <rect x="76" y="90" width="15" height="42" rx="4" fill="#52cddd" className="hs-bar hs-bar-3" />
            <rect x="103" y="65" width="15" height="67" rx="4" fill="#28759f" className="hs-bar hs-bar-4" />
            <rect x="130" y="54" width="15" height="78" rx="4" fill="#52cddd" className="hs-bar hs-bar-5" />
            <rect x="157" y="71" width="15" height="61" rx="4" fill="#28759f" className="hs-bar hs-bar-6" />
            <rect x="184" y="36" width="15" height="96" rx="4" fill="#52cddd" className="hs-bar hs-bar-7" />
          </g>
        </g>
      </g>

      {/* Satellite Card 3 (Clockwise #3 — 770ms): 3-Row List Glass Card */}
      <g transform="translate(630 238) rotate(10)">
        <g className="hs-satellite hs-sat-3">
          <g className="hs-ambient-float hs-float-sat-3" filter="url(#hs-shadow)">
            <rect x="0" y="0" width="195" height="142" rx="16" fill="url(#hs-pane)" stroke="#467ba0" />
            <rect x="18" y="20" width="158" height="25" rx="6" fill="#172f4b" />
            <circle cx="34" cy="32" r="4" fill="#62efd6" />
            <path d="M52 32h92" stroke="#5d769a" strokeWidth="3" fill="none" />
            <rect x="18" y="56" width="158" height="25" rx="6" fill="#172f4b" />
            <circle cx="34" cy="68" r="4" fill="#62efd6" />
            <path d="M52 68h92" stroke="#5d769a" strokeWidth="3" fill="none" />
            <rect x="18" y="92" width="158" height="25" rx="6" fill="#172f4b" />
            <circle cx="34" cy="104" r="4" fill="#62efd6" />
            <path d="M52 104h92" stroke="#5d769a" strokeWidth="3" fill="none" />
          </g>
        </g>
      </g>

      {/* Satellite Card 4 (Clockwise #4 — 845ms): </> Code Glass Card */}
      <g transform="translate(635 575)">
        <g className="hs-satellite hs-sat-4">
          <g className="hs-ambient-float hs-float-sat-4" filter="url(#hs-shadow)">
            <rect x="0" y="0" width="126" height="98" rx="18" fill="url(#hs-pane)" stroke="#467ba0" />
            <path d="M32 50l17-17m-17 17l17 17m43-17L75 33m17 17L75 67M68 29L58 72" stroke="#71efff" strokeWidth="4" fill="none" />
          </g>
        </g>
      </g>
    </svg>
  );
};
