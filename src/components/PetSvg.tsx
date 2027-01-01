"use client";

import React from "react";
import type { TipoPet } from "@/lib/game";

export type PetAnimacao =
  | "idle"
  | "feliz"
  | "comendo"
  | "dormindo"
  | "banho"
  | "precisando";

interface PetSvgProps {
  tipo: TipoPet;
  animacao?: PetAnimacao;
  className?: string;
}

export function PetSvg({
  tipo,
  animacao = "idle",
  className = "w-56 h-56",
}: PetSvgProps) {
  const animClass =
    animacao === "feliz"
      ? "animate-pet-jump"
      : animacao === "comendo"
      ? "animate-pet-eat"
      : animacao === "dormindo"
      ? "animate-pet-sleep"
      : animacao === "banho"
      ? "animate-pet-bath"
      : "animate-pet-idle";

  const isDormindo = animacao === "dormindo";
  const isComendo = animacao === "comendo";
  const isBanho = animacao === "banho";
  const isFeliz = animacao === "feliz";
  const isPrecisando = animacao === "precisando";

  return (
    <div className={`relative select-none flex items-center justify-center ${className}`}>
      {/* Effects Overlay: Zzz when sleeping */}
      {isDormindo && (
        <div className="pointer-events-none absolute -top-2 right-4 z-20 flex flex-col items-end">
          <span
            className="font-display text-2xl font-bold text-indigo-600 drop-shadow-sm animate-float-zzz"
            style={{ animationDelay: "0s" }}
          >
            Z
          </span>
          <span
            className="font-display text-xl font-bold text-purple-500 drop-shadow-sm animate-float-zzz"
            style={{ animationDelay: "0.7s" }}
          >
            z
          </span>
          <span
            className="font-display text-lg font-bold text-sky-500 drop-shadow-sm animate-float-zzz"
            style={{ animationDelay: "1.4s" }}
          >
            z
          </span>
        </div>
      )}

      {/* Effects Overlay: Soap Bubbles when bathing */}
      {isBanho && (
        <div className="pointer-events-none absolute inset-0 z-20 overflow-visible">
          <span
            className="absolute left-4 bottom-12 w-7 h-7 rounded-full border-2 border-white bg-cyan-200/60 shadow-inner animate-bubble-rise"
            style={{ animationDelay: "0s" }}
          />
          <span
            className="absolute right-5 bottom-16 w-9 h-9 rounded-full border-2 border-white bg-sky-200/60 shadow-inner animate-bubble-rise"
            style={{ animationDelay: "0.45s" }}
          />
          <span
            className="absolute left-12 top-10 w-5 h-5 rounded-full border-2 border-white bg-cyan-100/70 shadow-inner animate-bubble-rise"
            style={{ animationDelay: "0.9s" }}
          />
          <span
            className="absolute right-12 top-8 w-6 h-6 rounded-full border-2 border-white bg-teal-100/70 shadow-inner animate-bubble-rise"
            style={{ animationDelay: "1.25s" }}
          />
        </div>
      )}

      {/* Effects Overlay: Yummy food / hearts when eating */}
      {isComendo && (
        <div className="pointer-events-none absolute inset-0 z-20 overflow-visible">
          <span
            className="absolute left-6 top-6 text-2xl animate-sparkle-pop"
            style={{ animationDelay: "0s" }}
          >
            🍎
          </span>
          <span
            className="absolute right-6 top-4 text-2xl animate-sparkle-pop"
            style={{ animationDelay: "0.45s" }}
          >
            💖
          </span>
          <span
            className="absolute left-1/2 -top-2 text-xl animate-sparkle-pop"
            style={{ animationDelay: "0.85s" }}
          >
            🍪
          </span>
        </div>
      )}

      {/* Effects Overlay: Stars when jumping happy */}
      {isFeliz && (
        <div className="pointer-events-none absolute inset-0 z-20 overflow-visible">
          <span
            className="absolute left-5 top-5 text-2xl animate-sparkle-pop"
            style={{ animationDelay: "0s" }}
          >
            ⭐
          </span>
          <span
            className="absolute right-5 top-4 text-2xl animate-sparkle-pop"
            style={{ animationDelay: "0.35s" }}
          >
            ✨
          </span>
          <span
            className="absolute left-1/2 -top-3 text-2xl animate-sparkle-pop"
            style={{ animationDelay: "0.7s" }}
          >
            💛
          </span>
        </div>
      )}

      <svg
        viewBox="0 0 220 220"
        className={`w-full h-full drop-shadow-[0_10px_14px_rgba(15,23,42,0.14)] ${animClass}`}
        role="img"
        aria-label={`Desenho fofo de ${tipo}`}
      >
        {/* Ground shadow */}
        <ellipse cx="110" cy="198" rx="56" ry="11" fill="rgba(15,23,42,0.12)" />

        {tipo === "cachorrinho" && (
          <PuppyDrawing
            isDormindo={isDormindo}
            isComendo={isComendo}
            isFeliz={isFeliz}
            isBanho={isBanho}
            isPrecisando={isPrecisando}
          />
        )}

        {tipo === "gatinho" && (
          <KittyDrawing
            isDormindo={isDormindo}
            isComendo={isComendo}
            isFeliz={isFeliz}
            isBanho={isBanho}
            isPrecisando={isPrecisando}
          />
        )}

        {tipo === "dragaozinho" && (
          <DragonDrawing
            isDormindo={isDormindo}
            isComendo={isComendo}
            isFeliz={isFeliz}
            isBanho={isBanho}
            isPrecisando={isPrecisando}
          />
        )}

        {/* Cute foam bubbles on head during bath */}
        {isBanho && (
          <g>
            <circle cx="92" cy="48" r="10" fill="#FFFFFF" fillOpacity="0.92" />
            <circle cx="106" cy="43" r="12" fill="#FFFFFF" fillOpacity="0.95" />
            <circle cx="121" cy="48" r="9" fill="#FFFFFF" fillOpacity="0.92" />
            <circle cx="103" cy="39" r="3" fill="#BAE6FD" />
          </g>
        )}
      </svg>
    </div>
  );
}

interface ExpressionProps {
  isDormindo: boolean;
  isComendo: boolean;
  isFeliz: boolean;
  isBanho: boolean;
  isPrecisando: boolean;
}

function EyesAndCheeks({
  isDormindo,
  isComendo,
  isFeliz,
  isBanho,
  isPrecisando,
  eyeY = 100,
  cheekColor = "#FDA4AF",
}: ExpressionProps & { eyeY?: number; cheekColor?: string }) {
  const happyEyes = isFeliz || isComendo || isBanho;

  return (
    <g>
      {/* Rosy cheeks */}
      <ellipse cx="74" cy={eyeY + 13} rx="9" ry="5.5" fill={cheekColor} opacity="0.75" />
      <ellipse cx="146" cy={eyeY + 13} rx="9" ry="5.5" fill={cheekColor} opacity="0.75" />

      {isDormindo ? (
        <>
          <path
            d={`M 78 ${eyeY} Q 86 ${eyeY + 8} 94 ${eyeY}`}
            fill="none"
            stroke="#334155"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d={`M 126 ${eyeY} Q 134 ${eyeY + 8} 142 ${eyeY}`}
            fill="none"
            stroke="#334155"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      ) : happyEyes ? (
        <>
          <path
            d={`M 78 ${eyeY + 2} Q 86 ${eyeY - 9} 94 ${eyeY + 2}`}
            fill="none"
            stroke="#1E293B"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d={`M 126 ${eyeY + 2} Q 134 ${eyeY - 9} 142 ${eyeY + 2}`}
            fill="none"
            stroke="#1E293B"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        </>
      ) : isPrecisando ? (
        <>
          <circle cx="86" cy={eyeY} r="8" fill="#1E293B" />
          <circle cx="134" cy={eyeY} r="8" fill="#1E293B" />
          <circle cx="88" cy={eyeY - 2} r="3" fill="#FFFFFF" />
          <circle cx="136" cy={eyeY - 2} r="3" fill="#FFFFFF" />
          {/* Worried eyebrows */}
          <path
            d={`M 76 ${eyeY - 12} L 92 ${eyeY - 15}`}
            stroke="#475569"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d={`M 144 ${eyeY - 12} L 128 ${eyeY - 15}`}
            stroke="#475569"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="86" cy={eyeY} r="8.5" fill="#1E293B" />
          <circle cx="134" cy={eyeY} r="8.5" fill="#1E293B" />
          <circle cx="89" cy={eyeY - 3} r="3.2" fill="#FFFFFF" />
          <circle cx="137" cy={eyeY - 3} r="3.2" fill="#FFFFFF" />
          <circle cx="83" cy={eyeY + 3} r="1.5" fill="#FFFFFF" />
          <circle cx="131" cy={eyeY + 3} r="1.5" fill="#FFFFFF" />
        </>
      )}
    </g>
  );
}

function PuppyDrawing(props: ExpressionProps) {
  return (
    <g>
      {/* Wagging Tail */}
      <path
        d="M 155 162 Q 186 142 180 120"
        fill="none"
        stroke="#D97706"
        strokeWidth="13"
        strokeLinecap="round"
        className="animate-wag-tail"
      />
      {/* Body */}
      <ellipse cx="110" cy="156" rx="46" ry="38" fill="#F59E0B" />
      <ellipse cx="110" cy="162" rx="28" ry="26" fill="#FEF3C7" />

      {/* Cute Red Collar & Gold Tag */}
      <path
        d="M 76 131 Q 110 144 144 131"
        fill="none"
        stroke="#EF4444"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle cx="110" cy="143" r="6" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />

      {/* Paws */}
      <ellipse cx="83" cy="187" rx="14" ry="10" fill="#F59E0B" />
      <ellipse cx="137" cy="187" rx="14" ry="10" fill="#F59E0B" />
      <ellipse cx="83" cy="188" rx="9" ry="5.5" fill="#FEF3C7" />
      <ellipse cx="137" cy="188" rx="9" ry="5.5" fill="#FEF3C7" />

      {/* Floppy Ears */}
      <ellipse
        cx="58"
        cy="104"
        rx="16"
        ry="30"
        transform="rotate(14 58 104)"
        fill="#B45309"
      />
      <ellipse
        cx="162"
        cy="104"
        rx="16"
        ry="30"
        transform="rotate(-14 162 104)"
        fill="#B45309"
      />

      {/* Head */}
      <ellipse cx="110" cy="95" rx="50" ry="44" fill="#FBBF24" />
      {/* Cute patch around left eye */}
      <circle cx="86" cy="96" r="16" fill="#D97706" opacity="0.35" />
      {/* Muzzle */}
      <ellipse cx="110" cy="114" rx="22" ry="16" fill="#FEF3C7" />

      <EyesAndCheeks {...props} eyeY={95} />

      {/* Nose */}
      <ellipse cx="110" cy="108" rx="8" ry="5.5" fill="#1E293B" />
      <ellipse cx="108" cy="106.5" rx="2.5" ry="1.2" fill="#94A3B8" />

      {/* Mouth */}
      {props.isComendo ? (
        <ellipse cx="110" cy="121" rx="8" ry="7" fill="#FB7185" stroke="#1E293B" strokeWidth="2.5" />
      ) : props.isPrecisando ? (
        <path
          d="M 101 122 Q 110 116 119 122"
          fill="none"
          stroke="#1E293B"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ) : (
        <g>
          <path
            d="M 100 117 Q 105 123 110 117 Q 115 123 120 117"
            fill="none"
            stroke="#1E293B"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {props.isFeliz && (
            <ellipse cx="110" cy="124" rx="5" ry="6" fill="#FB7185" />
          )}
        </g>
      )}
    </g>
  );
}

function KittyDrawing(props: ExpressionProps) {
  return (
    <g>
      {/* Curled Wagging Tail */}
      <path
        d="M 152 166 Q 188 158 184 126 Q 182 114 170 118"
        fill="none"
        stroke="#F472B6"
        strokeWidth="12"
        strokeLinecap="round"
        className="animate-wag-tail"
      />

      {/* Body */}
      <ellipse cx="110" cy="157" rx="43" ry="37" fill="#F9A8D4" />
      <ellipse cx="110" cy="162" rx="26" ry="25" fill="#FDF2F8" />

      {/* Cute Mint Bow/Collar */}
      <path
        d="M 80 132 Q 110 144 140 132"
        fill="none"
        stroke="#34D399"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <circle cx="110" cy="142" r="5.5" fill="#FBBF24" />

      {/* Paws */}
      <ellipse cx="86" cy="187" rx="13" ry="9.5" fill="#F9A8D4" />
      <ellipse cx="134" cy="187" rx="13" ry="9.5" fill="#F9A8D4" />
      <ellipse cx="86" cy="188" rx="8" ry="5" fill="#FDF2F8" />
      <ellipse cx="134" cy="188" rx="8" ry="5" fill="#FDF2F8" />

      {/* Pointy Ears */}
      <polygon points="64,74 72,38 98,62" fill="#F472B6" stroke="#F472B6" strokeWidth="6" strokeLinejoin="round" />
      <polygon points="156,74 148,38 122,62" fill="#F472B6" stroke="#F472B6" strokeWidth="6" strokeLinejoin="round" />
      <polygon points="71,69 75,47 92,62" fill="#FCE7F3" />
      <polygon points="149,69 145,47 128,62" fill="#FCE7F3" />

      {/* Head */}
      <ellipse cx="110" cy="96" rx="49" ry="42" fill="#FBCFE8" />
      {/* Forehead stripes */}
      <path d="M 110 56 L 110 66" stroke="#EC4899" strokeWidth="4" strokeLinecap="round" />
      <path d="M 98 59 L 101 67" stroke="#EC4899" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 122 59 L 119 67" stroke="#EC4899" strokeWidth="3.5" strokeLinecap="round" />

      <EyesAndCheeks {...props} eyeY={97} cheekColor="#FB7185" />

      {/* Whiskers */}
      <g stroke="#9D174D" strokeWidth="2.2" strokeLinecap="round" opacity="0.65">
        <line x1="50" y1="102" x2="72" y2="106" />
        <line x1="48" y1="112" x2="71" y2="112" />
        <line x1="170" y1="102" x2="148" y2="106" />
        <line x1="172" y1="112" x2="149" y2="112" />
      </g>

      {/* Pink Triangle Nose */}
      <polygon points="105,107 115,107 110,113" fill="#EC4899" />

      {/* Mouth */}
      {props.isComendo ? (
        <ellipse cx="110" cy="121" rx="7.5" ry="6.5" fill="#FB7185" stroke="#831843" strokeWidth="2.2" />
      ) : props.isPrecisando ? (
        <path
          d="M 102 122 Q 110 116 118 122"
          fill="none"
          stroke="#831843"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M 101 117 Q 105.5 123 110 116 Q 114.5 123 119 117"
          fill="none"
          stroke="#831843"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

function DragonDrawing(props: ExpressionProps) {
  return (
    <g>
      {/* Cute Wings */}
      <path
        d="M 68 138 Q 28 112 38 150 Q 52 158 70 156 Z"
        fill="#38BDF8"
        stroke="#0284C7"
        strokeWidth="2.5"
        className="animate-wing-flap"
      />
      <path
        d="M 152 138 Q 192 112 182 150 Q 168 158 150 156 Z"
        fill="#38BDF8"
        stroke="#0284C7"
        strokeWidth="2.5"
      />

      {/* Dragon Tail */}
      <path
        d="M 150 166 Q 186 168 190 144"
        fill="none"
        stroke="#10B981"
        strokeWidth="14"
        strokeLinecap="round"
        className="animate-wag-tail"
      />
      <polygon points="184,142 197,134 195,150" fill="#FACC15" />

      {/* Body */}
      <ellipse cx="110" cy="156" rx="45" ry="38" fill="#10B981" />
      <ellipse cx="110" cy="161" rx="28" ry="28" fill="#FEF08A" />
      {/* Belly stripes */}
      <path d="M 90 150 Q 110 155 130 150" fill="none" stroke="#F59E0B" strokeWidth="2.5" opacity="0.5" />
      <path d="M 88 164 Q 110 169 132 164" fill="none" stroke="#F59E0B" strokeWidth="2.5" opacity="0.5" />

      {/* Little Feet */}
      <ellipse cx="84" cy="187" rx="14" ry="10" fill="#059669" />
      <ellipse cx="136" cy="187" rx="14" ry="10" fill="#059669" />

      {/* Cute Horns & Head Crest */}
      <polygon points="82,62 72,38 94,55" fill="#FACC15" stroke="#D97706" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="138,62 148,38 126,55" fill="#FACC15" stroke="#D97706" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="110" cy="52" r="7" fill="#38BDF8" />

      {/* Head */}
      <ellipse cx="110" cy="96" rx="49" ry="43" fill="#34D399" />
      {/* Snout */}
      <ellipse cx="110" cy="112" rx="24" ry="15" fill="#A7F3D0" />

      <EyesAndCheeks {...props} eyeY={93} cheekColor="#FDA4AF" />

      {/* Cute Dragon Nostrils */}
      <circle cx="101" cy="108" r="3" fill="#065F46" />
      <circle cx="119" cy="108" r="3" fill="#065F46" />

      {/* Mouth */}
      {props.isComendo ? (
        <ellipse cx="110" cy="121" rx="8" ry="6.5" fill="#FB7185" stroke="#064E3B" strokeWidth="2.2" />
      ) : props.isPrecisando ? (
        <path
          d="M 101 122 Q 110 116 119 122"
          fill="none"
          stroke="#064E3B"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ) : (
        <g>
          <path
            d="M 98 117 Q 110 126 122 117"
            fill="none"
            stroke="#064E3B"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Tiny cute tooth */}
          <polygon points="115,119 119,119 117,124" fill="#FFFFFF" />
        </g>
      )}
    </g>
  );
}
