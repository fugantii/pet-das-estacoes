"use client";

import React from "react";
import type { Estacao } from "@/lib/game";

interface SeasonalSceneProps {
  estacao: Estacao;
}

const PETALAS = [
  { left: "6%", delay: "0s", dur: "6.5s", size: "w-3.5 h-2.5", color: "bg-pink-300" },
  { left: "18%", delay: "1.4s", dur: "7.2s", size: "w-3 h-2", color: "bg-rose-200" },
  { left: "31%", delay: "2.8s", dur: "6.8s", size: "w-4 h-2.5", color: "bg-pink-200" },
  { left: "48%", delay: "0.7s", dur: "7.5s", size: "w-3 h-2.5", color: "bg-white" },
  { left: "63%", delay: "2.1s", dur: "6.4s", size: "w-3.5 h-2", color: "bg-pink-300" },
  { left: "78%", delay: "3.5s", dur: "7.0s", size: "w-3 h-2", color: "bg-rose-300" },
  { left: "90%", delay: "1.1s", dur: "6.9s", size: "w-3.5 h-2.5", color: "bg-pink-200" },
];

const FOLHAS = [
  { left: "7%", delay: "0s", dur: "7.4s", emoji: "🍂" },
  { left: "21%", delay: "1.6s", dur: "8.2s", emoji: "🍁" },
  { left: "36%", delay: "3.1s", dur: "7.0s", emoji: "🍂" },
  { left: "54%", delay: "0.9s", dur: "8.5s", emoji: "🍁" },
  { left: "70%", delay: "2.4s", dur: "7.6s", emoji: "🍂" },
  { left: "86%", delay: "4.0s", dur: "7.9s", emoji: "🍁" },
];

const FLOCOS = [
  { left: "5%", delay: "0s", dur: "6.0s", size: "w-2.5 h-2.5" },
  { left: "14%", delay: "1.2s", dur: "7.2s", size: "w-2 h-2" },
  { left: "25%", delay: "2.5s", dur: "5.8s", size: "w-3 h-3" },
  { left: "37%", delay: "0.5s", dur: "6.8s", size: "w-2 h-2" },
  { left: "49%", delay: "3.2s", dur: "6.2s", size: "w-2.5 h-2.5" },
  { left: "61%", delay: "1.7s", dur: "7.4s", size: "w-3 h-3" },
  { left: "73%", delay: "2.9s", dur: "5.9s", size: "w-2 h-2" },
  { left: "84%", delay: "0.8s", dur: "6.7s", size: "w-2.5 h-2.5" },
  { left: "93%", delay: "2.1s", dur: "6.3s", size: "w-2 h-2" },
];

const BRILHOS_VERAO = [
  { left: "12%", top: "18%", delay: "0s" },
  { left: "28%", top: "12%", delay: "0.6s" },
  { left: "52%", top: "22%", delay: "1.2s" },
  { left: "74%", top: "14%", delay: "0.4s" },
  { left: "88%", top: "26%", delay: "1.6s" },
];

export function SeasonalAmbientOverlay({ estacao }: SeasonalSceneProps) {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none opacity-65"
      aria-hidden="true"
    >
      {estacao === "primavera" &&
        PETALAS.map((p, i) => (
          <span
            key={i}
            className={`absolute -top-6 rounded-full ${p.size} ${p.color} animate-petal-float`}
            style={{
              left: p.left,
              animationDelay: `${i * 0.9}s`,
              animationDuration: "10s",
            }}
          />
        ))}
      {estacao === "verao" &&
        BRILHOS_VERAO.map((b, i) => (
          <span
            key={i}
            className="absolute text-xl animate-sun-sparkle"
            style={{ left: b.left, top: b.top, animationDelay: `${i * 0.7}s` }}
          >
            ☀️
          </span>
        ))}
      {estacao === "outono" &&
        FOLHAS.map((f, i) => (
          <span
            key={i}
            className="absolute -top-6 text-2xl animate-leaf-fall"
            style={{
              left: f.left,
              animationDelay: `${i * 1.1}s`,
              animationDuration: "11s",
            }}
          >
            {f.emoji}
          </span>
        ))}
      {estacao === "inverno" &&
        FLOCOS.map((floco, i) => (
          <span
            key={i}
            className={`absolute -top-6 rounded-full bg-white shadow-sm animate-snow-fall ${floco.size}`}
            style={{
              left: floco.left,
              animationDelay: `${i * 0.8}s`,
              animationDuration: "9.5s",
            }}
          />
        ))}
    </div>
  );
}

export function SeasonalStageBackdrop({ estacao }: SeasonalSceneProps) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Dynamic SVG Landscape per season */}
      {estacao === "primavera" && <PrimaveraSvg />}
      {estacao === "verao" && <VeraoSvg />}
      {estacao === "outono" && <OutonoSvg />}
      {estacao === "inverno" && <InvernoSvg />}

      {/* Climate Particle Animations */}
      {estacao === "primavera" &&
        PETALAS.map((p, i) => (
          <span
            key={i}
            className={`absolute -top-4 rounded-full ${p.size} ${p.color} shadow-sm animate-petal-float`}
            style={{
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.dur,
            }}
          />
        ))}

      {estacao === "verao" &&
        BRILHOS_VERAO.map((b, i) => (
          <span
            key={i}
            className="absolute text-lg sm:text-xl animate-sun-sparkle"
            style={{ left: b.left, top: b.top, animationDelay: b.delay }}
          >
            ✨
          </span>
        ))}

      {estacao === "outono" &&
        FOLHAS.map((f, i) => (
          <span
            key={i}
            className="absolute -top-5 text-xl sm:text-2xl animate-leaf-fall"
            style={{
              left: f.left,
              animationDelay: f.delay,
              animationDuration: f.dur,
            }}
          >
            {f.emoji}
          </span>
        ))}

      {estacao === "inverno" &&
        FLOCOS.map((floco, i) => (
          <span
            key={i}
            className={`absolute -top-4 rounded-full bg-white/95 shadow-[0_0_8px_rgba(255,255,255,0.9)] animate-snow-fall ${floco.size}`}
            style={{
              left: floco.left,
              animationDelay: floco.delay,
              animationDuration: floco.dur,
            }}
          />
        ))}
    </div>
  );
}

function PrimaveraSvg() {
  return (
    <svg
      viewBox="0 0 800 360"
      preserveAspectRatio="xMidYMax slice"
      className="w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="skySpring" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="65%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#DCFCE7" />
        </linearGradient>
      </defs>
      <rect width="800" height="360" fill="url(#skySpring)" />

      {/* Soft sun */}
      <circle cx="690" cy="65" r="36" fill="#FDE047" opacity="0.9" />
      <circle cx="690" cy="65" r="50" fill="#FEF08A" opacity="0.35" />

      {/* Fluffy Clouds */}
      <g className="animate-cloud-drift" opacity="0.92">
        <ellipse cx="145" cy="70" rx="45" ry="20" fill="#FFFFFF" />
        <ellipse cx="175" cy="62" rx="34" ry="22" fill="#FFFFFF" />
        <ellipse cx="115" cy="72" rx="28" ry="15" fill="#FFFFFF" />
      </g>
      <g className="animate-cloud-drift" style={{ animationDelay: "3s" }} opacity="0.88">
        <ellipse cx="480" cy="56" rx="42" ry="17" fill="#FFFFFF" />
        <ellipse cx="508" cy="49" rx="30" ry="19" fill="#FFFFFF" />
      </g>

      {/* Distant Rolling Green Hills */}
      <path
        d="M 0 265 Q 190 205 410 250 T 800 235 L 800 360 L 0 360 Z"
        fill="#86EFAC"
      />
      <path
        d="M 0 285 Q 250 240 500 275 T 800 270 L 800 360 L 0 360 Z"
        fill="#4ADE80"
      />

      {/* Blossoming Spring Trees */}
      <g>
        <rect x="64" y="185" width="16" height="90" rx="6" fill="#92400E" />
        <circle cx="72" cy="170" r="38" fill="#F9A8D4" />
        <circle cx="48" cy="182" r="26" fill="#FBCFE8" />
        <circle cx="96" cy="182" r="26" fill="#F472B6" />
        <circle cx="72" cy="148" r="25" fill="#FCE7F3" />
      </g>
      <g>
        <rect x="710" y="190" width="16" height="86" rx="6" fill="#92400E" />
        <circle cx="718" cy="175" r="36" fill="#F9A8D4" />
        <circle cx="695" cy="188" r="24" fill="#F472B6" />
        <circle cx="742" cy="186" r="25" fill="#FBCFE8" />
      </g>

      {/* Foreground Flowery Meadow */}
      <path
        d="M 0 302 Q 400 275 800 302 L 800 360 L 0 360 Z"
        fill="#22C55E"
      />

      {/* Colorful Flowers on the Lawn */}
      {[
        { x: 120, y: 318, c: "#F43F5E" },
        { x: 175, y: 332, c: "#FACC15" },
        { x: 245, y: 312, c: "#EC4899" },
        { x: 560, y: 314, c: "#A855F7" },
        { x: 635, y: 330, c: "#FACC15" },
        { x: 695, y: 316, c: "#FB7185" },
      ].map((fl, idx) => (
        <g key={idx} transform={`translate(${fl.x}, ${fl.y})`}>
          <line x1="0" y1="0" x2="0" y2="14" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="-5" cy="-2" r="4.5" fill={fl.c} />
          <circle cx="5" cy="-2" r="4.5" fill={fl.c} />
          <circle cx="0" cy="-7" r="4.5" fill={fl.c} />
          <circle cx="0" cy="3" r="4.5" fill={fl.c} />
          <circle cx="0" cy="-2" r="3.5" fill="#FEF08A" />
        </g>
      ))}
    </svg>
  );
}

function VeraoSvg() {
  return (
    <svg
      viewBox="0 0 800 360"
      preserveAspectRatio="xMidYMax slice"
      className="w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="skySummer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="55%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
        <linearGradient id="seaSummer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <rect width="800" height="360" fill="url(#skySummer)" />

      {/* Bright Spinning Sun */}
      <g transform="translate(685, 72)">
        <g className="animate-sun-spin">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="0"
              y1="-56"
              x2="0"
              y2="-42"
              stroke="#FDE047"
              strokeWidth="6"
              strokeLinecap="round"
              transform={`rotate(${deg})`}
            />
          ))}
        </g>
        <circle cx="0" cy="0" r="36" fill="#FACC15" />
        <circle cx="0" cy="0" r="28" fill="#FEF08A" />
      </g>

      {/* Fluffy White Cloud */}
      <g className="animate-cloud-drift" opacity="0.9">
        <ellipse cx="185" cy="68" rx="48" ry="19" fill="#FFFFFF" />
        <ellipse cx="215" cy="58" rx="34" ry="20" fill="#FFFFFF" />
      </g>

      {/* Vibrant Turquoise Sea / Pool Water */}
      <rect x="0" y="232" width="800" height="72" fill="url(#seaSummer)" />
      <g className="animate-wave-slide" opacity="0.55">
        <path
          d="M -20 250 Q 40 240 100 250 T 220 250 T 340 250 T 460 250 T 580 250 T 700 250 T 820 250"
          fill="none"
          stroke="#ECFEFF"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M 10 272 Q 70 262 130 272 T 250 272 T 370 272 T 490 272 T 610 272 T 730 272 T 850 272"
          fill="none"
          stroke="#CFFAFE"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>

      {/* Golden Sandy Beach */}
      <path
        d="M 0 288 Q 380 262 800 292 L 800 360 L 0 360 Z"
        fill="#FDE68A"
      />
      <path
        d="M 0 308 Q 410 286 800 310 L 800 360 L 0 360 Z"
        fill="#FCD34D"
      />

      {/* Palm Tree on the Left */}
      <g>
        <path
          d="M 65 305 Q 82 230 98 175"
          fill="none"
          stroke="#92400E"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path d="M 98 175 Q 45 152 32 185 Q 68 175 98 175 Z" fill="#16A34A" />
        <path d="M 98 175 Q 65 130 112 132 Q 108 158 98 175 Z" fill="#22C55E" />
        <path d="M 98 175 Q 145 138 164 174 Q 130 170 98 175 Z" fill="#16A34A" />
        <path d="M 98 175 Q 145 182 146 212 Q 120 192 98 175 Z" fill="#15803D" />
      </g>

      {/* Striped Beach Umbrella on the Right */}
      <g transform="translate(688, 222)">
        <line x1="0" y1="0" x2="0" y2="80" stroke="#CBD5E1" strokeWidth="5" />
        <path d="M -52 6 Q 0 -46 52 6 Z" fill="#EF4444" />
        <path d="M -26 6 Q 0 -46 26 6 Z" fill="#FFFFFF" />
        <path d="M -10 6 Q 0 -46 10 6 Z" fill="#FACC15" />
      </g>

      {/* Cute Beach Ball */}
      <g transform="translate(170, 316)">
        <circle cx="0" cy="0" r="14" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="2" />
        <path d="M -10 -10 Q 0 0 -10 10" fill="none" stroke="#EF4444" strokeWidth="5" />
        <path d="M 10 -10 Q 0 0 10 10" fill="none" stroke="#FACC15" strokeWidth="5" />
      </g>
    </svg>
  );
}

function OutonoSvg() {
  return (
    <svg
      viewBox="0 0 800 360"
      preserveAspectRatio="xMidYMax slice"
      className="w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="skyAutumn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="55%" stopColor="#FDBA74" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
      </defs>
      <rect width="800" height="360" fill="url(#skyAutumn)" />

      {/* Golden Sun */}
      <circle cx="145" cy="86" r="38" fill="#FEF08A" opacity="0.9" />
      <circle cx="145" cy="86" r="54" fill="#FDE047" opacity="0.28" />

      {/* Warm Rolling Hills */}
      <path
        d="M 0 260 Q 220 205 460 250 T 800 240 L 800 360 L 0 360 Z"
        fill="#F59E0B"
        opacity="0.65"
      />
      <path
        d="M 0 288 Q 300 248 560 285 T 800 278 L 800 360 L 0 360 Z"
        fill="#D97706"
        opacity="0.85"
      />

      {/* Autumn Trees */}
      <g>
        <rect x="74" y="182" width="18" height="96" rx="6" fill="#78350F" />
        <circle cx="83" cy="166" r="40" fill="#EA580C" />
        <circle cx="56" cy="180" r="28" fill="#F97316" />
        <circle cx="110" cy="178" r="27" fill="#F59E0B" />
        <circle cx="83" cy="140" r="25" fill="#DC2626" />
      </g>
      <g>
        <rect x="702" y="185" width="18" height="92" rx="6" fill="#78350F" />
        <circle cx="711" cy="168" r="38" fill="#F59E0B" />
        <circle cx="684" cy="182" r="27" fill="#EA580C" />
        <circle cx="736" cy="180" r="26" fill="#FB923C" />
      </g>

      {/* Foreground Autumn Meadow */}
      <path
        d="M 0 304 Q 400 280 800 304 L 800 360 L 0 360 Z"
        fill="#B45309"
      />

      {/* Cute Fallen Leaves & Mushrooms on Ground */}
      <ellipse cx="185" cy="322" rx="12" ry="5" fill="#F59E0B" />
      <ellipse cx="620" cy="324" rx="14" ry="5" fill="#EA580C" />
      <g transform="translate(135, 314)">
        <rect x="-3" y="2" width="6" height="10" rx="2" fill="#FEF3C7" />
        <path d="M -11 4 Q 0 -10 11 4 Z" fill="#EF4444" />
        <circle cx="-4" cy="-1" r="2" fill="#FFFFFF" />
        <circle cx="4" cy="0" r="1.5" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

function InvernoSvg() {
  return (
    <svg
      viewBox="0 0 800 360"
      preserveAspectRatio="xMidYMax slice"
      className="w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="skyWinter" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="55%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#F0F9FF" />
        </linearGradient>
      </defs>
      <rect width="800" height="360" fill="url(#skyWinter)" />

      {/* Crisp Winter Sun / Moon Glow */}
      <circle cx="670" cy="70" r="32" fill="#FEF9C3" opacity="0.92" />
      <circle cx="670" cy="70" r="48" fill="#E0F2FE" opacity="0.4" />

      {/* Snow-capped Mountains */}
      <polygon points="-20,295 140,120 300,295" fill="#64748B" opacity="0.65" />
      <polygon points="140,120 96,170 124,162 142,178 164,162 184,170" fill="#FFFFFF" />

      <polygon points="210,300 410,105 610,300" fill="#475569" opacity="0.6" />
      <polygon points="410,105 352,162 385,152 410,170 438,152 468,162" fill="#FFFFFF" />

      <polygon points="490,295 660,130 830,295" fill="#64748B" opacity="0.7" />
      <polygon points="660,130 612,178 640,170 662,184 686,168 708,178" fill="#FFFFFF" />

      {/* Frosted Pine Trees */}
      {[
        { x: 75, y: 270, s: 1 },
        { x: 122, y: 278, s: 0.8 },
        { x: 682, y: 275, s: 0.85 },
        { x: 730, y: 268, s: 1.05 },
      ].map((t, idx) => (
        <g key={idx} transform={`translate(${t.x}, ${t.y}) scale(${t.s})`}>
          <rect x="-5" y="0" width="10" height="26" fill="#78350F" />
          <polygon points="0,-64 -28,-22 28,-22" fill="#0F766E" />
          <polygon points="0,-82 -22,-44 22,-44" fill="#14B8A6" />
          <polygon points="0,-82 -12,-60 12,-60" fill="#FFFFFF" opacity="0.9" />
          <polygon points="0,-46 -32,-2 32,-2" fill="#0D9488" />
        </g>
      ))}

      {/* Thick Snowy Hills */}
      <path
        d="M 0 288 Q 220 262 450 286 T 800 280 L 800 360 L 0 360 Z"
        fill="#E0F2FE"
      />
      <path
        d="M 0 304 Q 400 282 800 304 L 800 360 L 0 360 Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}
