"use client";

import React from "react";
import type { CodigoAcessorio, FaseVida, TipoPet } from "@/lib/game";

export type PetAnimacao =
  | "idle"
  | "feliz"
  | "comendo"
  | "dormindo"
  | "banho"
  | "precisando"
  | "evoluindo";

interface PetSvgProps {
  tipo: TipoPet;
  faseVida?: FaseVida;
  estaDoente?: boolean;
  animacao?: PetAnimacao;
  acessoriosEquipados?: CodigoAcessorio[];
  className?: string;
}

export function PetSvg({
  tipo,
  faseVida = "crianca",
  estaDoente = false,
  animacao = "idle",
  acessoriosEquipados = [],
  className = "w-56 h-56",
}: PetSvgProps) {
  const isOvo = faseVida === "ovo";
  const animClass =
    animacao === "evoluindo"
      ? "animate-evolution-glow"
      : isOvo
      ? "animate-egg-wobble"
      : animacao === "feliz"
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
  const isPrecisando = animacao === "precisando" || estaDoente;
  const temAcessorio = (codigo: CodigoAcessorio) =>
    acessoriosEquipados.includes(codigo);
  const eyeY = tipo === "dragaozinho" ? 93 : tipo === "gatinho" ? 97 : 95;

  const scaleTransform =
    faseVida === "bebe"
      ? "translate(110, 198) scale(0.76, 0.74) translate(-110, -198)"
      : faseVida === "crianca"
      ? "translate(110, 198) scale(0.92, 0.92) translate(-110, -198)"
      : faseVida === "adolescente"
      ? "translate(110, 198) scale(0.99, 1.01) translate(-110, -198)"
      : faseVida === "adulto"
      ? "translate(110, 198) scale(1.04, 1.05) translate(-110, -198)"
      : undefined;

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
        <ellipse cx="110" cy="198" rx={isOvo ? 40 : 56} ry="11" fill="rgba(15,23,42,0.12)" />

        {isOvo ? (
          <EggDrawing tipo={tipo} />
        ) : (
          <g transform={scaleTransform}>
            {/* Adult golden aura */}
            {faseVida === "adulto" && (
              <ellipse
                cx="110"
                cy="128"
                rx="78"
                ry="76"
                fill="rgba(250, 204, 21, 0.14)"
              />
            )}

            {/* Back layer of Explorer Cape so it flows behind the pet */}
            {temAcessorio("capa_explorador") && <ExplorerCapeBackSvg />}

            {tipo === "cachorrinho" && (
              <PuppyDrawing
                isDormindo={isDormindo}
                isComendo={isComendo}
                isFeliz={isFeliz}
                isBanho={isBanho}
                isPrecisando={isPrecisando}
                faseVida={faseVida}
              />
            )}

            {tipo === "gatinho" && (
              <KittyDrawing
                isDormindo={isDormindo}
                isComendo={isComendo}
                isFeliz={isFeliz}
                isBanho={isBanho}
                isPrecisando={isPrecisando}
                faseVida={faseVida}
              />
            )}

            {tipo === "dragaozinho" && (
              <DragonDrawing
                isDormindo={isDormindo}
                isComendo={isComendo}
                isFeliz={isFeliz}
                isBanho={isBanho}
                isPrecisando={isPrecisando}
                faseVida={faseVida}
              />
            )}

            {/* Phase-specific details */}
            {faseVida === "bebe" && <BabyDetailsSvg />}
            {faseVida === "adolescente" && <TeenDetailsSvg tipo={tipo} />}
            {faseVida === "adulto" && <AdultDetailsSvg tipo={tipo} />}

            {/* Front Collar/Clasp of Explorer Cape */}
            {temAcessorio("capa_explorador") && <ExplorerCapeFrontSvg />}

            {/* Winter Knit Beanie & Scarf */}
            {temAcessorio("gorro_cachecol") && <GorroCachecolSvg />}

            {/* Sunglasses over the eyes */}
            {temAcessorio("oculos_sol") && <OculosSolSvg eyeY={eyeY} />}

            {/* Spring Flower Crown */}
            {temAcessorio("coroa_flores") && <CoroaFloresSvg />}

            {/* Summer Straw Hat */}
            {temAcessorio("chapeu_palha") && <ChapeuPalhaSvg />}

            {/* Golden Champion Crown */}
            {temAcessorio("coroa_campeao") && <CoroaCampeaoSvg />}

            {/* Sick overlay: thermometer + cold droplet */}
            {estaDoente && <SickOverlaySvg />}

            {/* Cute foam bubbles on head during bath */}
            {isBanho && (
              <g>
                <circle cx="92" cy="48" r="10" fill="#FFFFFF" fillOpacity="0.92" />
                <circle cx="106" cy="43" r="12" fill="#FFFFFF" fillOpacity="0.95" />
                <circle cx="121" cy="48" r="9" fill="#FFFFFF" fillOpacity="0.92" />
                <circle cx="103" cy="39" r="3" fill="#BAE6FD" />
              </g>
            )}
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
  faseVida?: FaseVida;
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

function OculosSolSvg({ eyeY = 95 }: { eyeY?: number }) {
  return (
    <g>
      {/* Temple arms */}
      <line
        x1="57"
        y1={eyeY - 4}
        x2="68"
        y2={eyeY - 2}
        stroke="#0F172A"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <line
        x1="163"
        y1={eyeY - 4}
        x2="152"
        y2={eyeY - 2}
        stroke="#0F172A"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Bridge */}
      <path
        d={`M 102 ${eyeY - 3} Q 110 ${eyeY - 8} 118 ${eyeY - 3}`}
        fill="none"
        stroke="#0EA5E9"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Left lens */}
      <rect
        x="67"
        y={eyeY - 12}
        width="37"
        height="24"
        rx="10"
        fill="#0F172A"
        fillOpacity="0.88"
        stroke="#38BDF8"
        strokeWidth="3.5"
      />
      {/* Right lens */}
      <rect
        x="116"
        y={eyeY - 12}
        width="37"
        height="24"
        rx="10"
        fill="#0F172A"
        fillOpacity="0.88"
        stroke="#38BDF8"
        strokeWidth="3.5"
      />
      {/* Glossy reflections */}
      <line
        x1="74"
        y1={eyeY - 7}
        x2="83"
        y2={eyeY + 5}
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        opacity="0.7"
      />
      <line
        x1="82"
        y1={eyeY - 7}
        x2="87"
        y2={eyeY - 1}
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.5"
      />
      <line
        x1="123"
        y1={eyeY - 7}
        x2="132"
        y2={eyeY + 5}
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        opacity="0.7"
      />
      <line
        x1="131"
        y1={eyeY - 7}
        x2="136"
        y2={eyeY - 1}
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.5"
      />
    </g>
  );
}

function ChapeuPalhaSvg() {
  return (
    <g>
      {/* Back brim shadow */}
      <ellipse cx="110" cy="59" rx="60" ry="13" fill="#D97706" />
      {/* Wide straw brim */}
      <ellipse
        cx="110"
        cy="56"
        rx="59"
        ry="12"
        fill="#FDE68A"
        stroke="#D97706"
        strokeWidth="2.5"
      />
      {/* Crown dome */}
      <path
        d="M 75 54 Q 77 25 110 25 Q 143 25 145 54 Z"
        fill="#FCD34D"
        stroke="#D97706"
        strokeWidth="2.5"
      />
      {/* Straw weave texture */}
      <path
        d="M 83 36 Q 110 32 137 36"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <path
        d="M 79 44 Q 110 40 141 44"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      {/* Sky-blue summer ribbon */}
      <path
        d="M 75 51 Q 110 56 145 51 L 145 56 Q 110 61 75 56 Z"
        fill="#0EA5E9"
      />
      {/* Little ribbon bow side */}
      <circle cx="142" cy="53" r="4" fill="#38BDF8" />
    </g>
  );
}

function CoroaFloresSvg() {
  const flores = [
    { x: 74, y: 61, c: "#FB7185", centro: "#FEF08A" },
    { x: 91, y: 53, c: "#FACC15", centro: "#F97316" },
    { x: 110, y: 50, c: "#EC4899", centro: "#FEF9C3" },
    { x: 129, y: 53, c: "#A855F7", centro: "#FEF08A" },
    { x: 146, y: 61, c: "#38BDF8", centro: "#FEF08A" },
  ];

  return (
    <g>
      {/* Leafy green vine band */}
      <path
        d="M 67 63 Q 110 44 153 63"
        fill="none"
        stroke="#16A34A"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Little leaves */}
      <ellipse cx="82" cy="55" rx="7" ry="3.5" transform="rotate(-25 82 55)" fill="#22C55E" />
      <ellipse cx="101" cy="49" rx="7" ry="3.5" transform="rotate(-10 101 49)" fill="#4ADE80" />
      <ellipse cx="120" cy="49" rx="7" ry="3.5" transform="rotate(10 120 49)" fill="#4ADE80" />
      <ellipse cx="138" cy="55" rx="7" ry="3.5" transform="rotate(25 138 55)" fill="#22C55E" />

      {/* Blossoms */}
      {flores.map((fl, idx) => (
        <g key={idx} transform={`translate(${fl.x}, ${fl.y})`}>
          <circle cx="-5" cy="0" r="4.5" fill={fl.c} />
          <circle cx="5" cy="0" r="4.5" fill={fl.c} />
          <circle cx="0" cy="-5" r="4.5" fill={fl.c} />
          <circle cx="0" cy="5" r="4.5" fill={fl.c} />
          <circle cx="0" cy="0" r="3.4" fill={fl.centro} />
        </g>
      ))}
    </g>
  );
}

function GorroCachecolSvg() {
  return (
    <g>
      {/* Cozy Scarf Tail hanging down */}
      <path
        d="M 124 137 L 138 134 L 143 168 L 128 170 Z"
        fill="#DC2626"
        stroke="#991B1B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <line x1="126" y1="151" x2="140" y2="149" stroke="#FEF3C7" strokeWidth="3.5" />
      <line x1="127" y1="161" x2="142" y2="159" stroke="#14B8A6" strokeWidth="3.5" />

      {/* Scarf Wrap around Neck */}
      <path
        d="M 71 131 Q 110 147 149 131 Q 147 144 110 153 Q 73 144 71 131 Z"
        fill="#EF4444"
        stroke="#991B1B"
        strokeWidth="2"
      />
      <path
        d="M 86 138 Q 110 147 134 138"
        fill="none"
        stroke="#FEF3C7"
        strokeWidth="2.8"
        strokeDasharray="6 5"
        strokeLinecap="round"
      />

      {/* Winter Knit Beanie on Head */}
      <path
        d="M 72 58 Q 76 23 110 23 Q 144 23 148 58 Z"
        fill="#EF4444"
        stroke="#991B1B"
        strokeWidth="2.5"
      />
      {/* Stripes on beanie */}
      <path
        d="M 79 42 Q 110 34 141 42"
        fill="none"
        stroke="#14B8A6"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M 86 32 Q 110 26 134 32"
        fill="none"
        stroke="#FEF3C7"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Ribbed Folded Brim */}
      <rect
        x="69"
        y="50"
        width="82"
        height="14"
        rx="7"
        fill="#FEF3C7"
        stroke="#D97706"
        strokeWidth="2"
      />
      {[80, 92, 104, 116, 128, 140].map((x) => (
        <line
          key={x}
          x1={x}
          y1="52"
          x2={x}
          y2="62"
          stroke="#F59E0B"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      ))}
      {/* Fluffy Pom-Pom */}
      <circle
        cx="110"
        cy="19"
        r="9"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="2"
      />
    </g>
  );
}

function ExplorerCapeBackSvg() {
  return (
    <g>
      {/* Flowing Explorer Cape behind the pet */}
      <path
        d="M 72 132 Q 44 162 48 192 Q 110 202 172 192 Q 176 162 148 132 Z"
        fill="#B45309"
        stroke="#78350F"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Inner cape lining */}
      <path
        d="M 76 136 Q 55 164 58 186 Q 110 194 162 186 Q 165 164 144 136 Z"
        fill="#EA580C"
        opacity="0.7"
      />
    </g>
  );
}

function ExplorerCapeFrontSvg() {
  return (
    <g>
      {/* Cape Shoulders/Collar */}
      <path
        d="M 71 131 Q 110 146 149 131 Q 144 141 110 148 Q 76 141 71 131 Z"
        fill="#D97706"
        stroke="#78350F"
        strokeWidth="2.2"
      />
      {/* Gold Explorer Compass Clasp */}
      <circle
        cx="110"
        cy="141"
        r="7.5"
        fill="#FACC15"
        stroke="#92400E"
        strokeWidth="2"
      />
      <polygon points="110,136 113,141 110,146 107,141" fill="#EA580C" />
    </g>
  );
}

function CoroaCampeaoSvg() {
  return (
    <g>
      {/* Crown base and 3 royal points */}
      <path
        d="M 76 58 L 72 28 L 93 42 L 110 20 L 127 42 L 148 28 L 144 58 Z"
        fill="#FACC15"
        stroke="#B45309"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Inner golden highlight */}
      <path
        d="M 80 54 L 78 35 L 94 45 L 110 27 L 126 45 L 142 35 L 140 54 Z"
        fill="#FEF08A"
        opacity="0.55"
      />
      {/* Crown rim */}
      <rect
        x="75"
        y="51"
        width="70"
        height="9"
        rx="4.5"
        fill="#F59E0B"
        stroke="#B45309"
        strokeWidth="2"
      />
      {/* Tip orbs */}
      <circle cx="72" cy="27" r="4" fill="#FEF08A" stroke="#B45309" strokeWidth="1.5" />
      <circle cx="110" cy="19" r="5" fill="#FEF08A" stroke="#B45309" strokeWidth="1.5" />
      <circle cx="148" cy="27" r="4" fill="#FEF08A" stroke="#B45309" strokeWidth="1.5" />
      {/* Royal Gems */}
      <circle cx="110" cy="43" r="4.5" fill="#EF4444" stroke="#991B1B" strokeWidth="1.2" />
      <circle cx="91" cy="47" r="3.5" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1.2" />
      <circle cx="129" cy="47" r="3.5" fill="#10B981" stroke="#047857" strokeWidth="1.2" />
    </g>
  );
}

export function AccessorySvgPreview({
  codigo,
  className = "w-16 h-16",
}: {
  codigo: CodigoAcessorio;
  className?: string;
}) {
  const viewBoxes: Record<CodigoAcessorio, string> = {
    oculos_sol: "58 75 104 42",
    chapeu_palha: "46 18 128 58",
    coroa_flores: "60 36 100 38",
    gorro_cachecol: "56 10 108 168",
    capa_explorador: "40 124 140 80",
    coroa_campeao: "62 12 96 56",
  };

  return (
    <svg
      viewBox={viewBoxes[codigo]}
      className={className}
      role="img"
      aria-label={`Ícone de ${codigo}`}
    >
      {codigo === "oculos_sol" && <OculosSolSvg eyeY={95} />}
      {codigo === "chapeu_palha" && <ChapeuPalhaSvg />}
      {codigo === "coroa_flores" && <CoroaFloresSvg />}
      {codigo === "gorro_cachecol" && <GorroCachecolSvg />}
      {codigo === "capa_explorador" && (
        <g>
          <ExplorerCapeBackSvg />
          <ExplorerCapeFrontSvg />
        </g>
      )}
      {codigo === "coroa_campeao" && <CoroaCampeaoSvg />}
    </svg>
  );
}

function EggDrawing({ tipo }: { tipo: TipoPet }) {
  const cores =
    tipo === "cachorrinho"
      ? {
          base: "#FEF3C7",
          borda: "#D97706",
          faixa: "#F59E0B",
          detalhe: "#B45309",
        }
      : tipo === "gatinho"
      ? {
          base: "#FCE7F3",
          borda: "#DB2777",
          faixa: "#F472B6",
          detalhe: "#BE185D",
        }
      : {
          base: "#D1FAE5",
          borda: "#059669",
          faixa: "#34D399",
          detalhe: "#FACC15",
        };

  return (
    <g>
      {/* Egg Shell */}
      <path
        d="M 110 52 C 74 52 58 106 58 144 C 58 176 80 194 110 194 C 140 194 162 176 162 144 C 162 106 146 52 110 52 Z"
        fill={cores.base}
        stroke={cores.borda}
        strokeWidth="4.5"
      />
      {/* Zigzag pattern */}
      <path
        d="M 62 132 L 78 118 L 94 134 L 110 116 L 126 134 L 142 118 L 158 132"
        fill="none"
        stroke={cores.faixa}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Cute dots / spots */}
      <circle cx="88" cy="90" r="8" fill={cores.faixa} opacity="0.85" />
      <circle cx="132" cy="96" r="6.5" fill={cores.detalhe} opacity="0.7" />
      <circle cx="84" cy="160" r="7" fill={cores.detalhe} opacity="0.65" />
      <circle cx="134" cy="158" r="9" fill={cores.faixa} opacity="0.8" />
      {/* Shine */}
      <ellipse
        cx="90"
        cy="78"
        rx="6"
        ry="12"
        transform="rotate(24 90 78)"
        fill="#FFFFFF"
        opacity="0.75"
      />
    </g>
  );
}

function BabyDetailsSvg() {
  return (
    <g>
      {/* Cute baby curl on top of head */}
      <path
        d="M 106 54 Q 112 40 120 48 Q 124 54 116 56"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Little baby pacifier */}
      <circle cx="110" cy="126" r="6.5" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
      <circle cx="110" cy="126" r="2.8" fill="#BAE6FD" />
    </g>
  );
}

function TeenDetailsSvg({ tipo }: { tipo: TipoPet }) {
  return (
    <g>
      {/* Cool sporty bandana around neck */}
      <path
        d="M 74 132 Q 110 148 146 132 L 122 152 L 110 143 L 98 152 Z"
        fill={tipo === "gatinho" ? "#8B5CF6" : tipo === "dragaozinho" ? "#0EA5E9" : "#EF4444"}
        stroke="#1E293B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Cool tuft / star clip */}
      <polygon
        points="135,62 138,68 144,68 139,72 141,78 135,74 129,78 131,72 126,68 132,68"
        fill="#FACC15"
        stroke="#CA8A04"
        strokeWidth="1.2"
      />
    </g>
  );
}

function AdultDetailsSvg({ tipo }: { tipo: TipoPet }) {
  return (
    <g>
      {/* Majestic golden star medal */}
      <circle cx="110" cy="144" r="9.5" fill="#FACC15" stroke="#B45309" strokeWidth="2.2" />
      <polygon
        points="110,138 112,142 116,142 113,145 114,149 110,147 106,149 107,145 104,142 108,142"
        fill="#FEF08A"
      />
      {/* Majestic sparkles */}
      <circle cx="52" cy="70" r="3" fill="#FACC15" />
      <circle cx="168" cy="68" r="3.5" fill="#FACC15" />
      {tipo === "dragaozinho" && (
        <polygon
          points="110,36 105,50 115,50"
          fill="#FACC15"
          stroke="#B45309"
          strokeWidth="1.5"
        />
      )}
    </g>
  );
}

function SickOverlaySvg() {
  return (
    <g>
      {/* Blue cold/sweat droplet */}
      <path
        d="M 150 74 C 150 74 158 86 158 92 C 158 96.5 154.5 100 150 100 C 145.5 100 142 96.5 142 92 C 142 86 150 74 150 74 Z"
        fill="#38BDF8"
        stroke="#0284C7"
        strokeWidth="2"
      />
      <ellipse cx="147.5" cy="91" rx="2" ry="3.5" fill="#E0F2FE" />
      {/* Thermometer in mouth */}
      <g transform="rotate(-22 125 122)">
        <rect
          x="112"
          y="118"
          width="32"
          height="7"
          rx="3.5"
          fill="#FFFFFF"
          stroke="#475569"
          strokeWidth="2"
        />
        <rect x="116" y="120.5" width="22" height="2" rx="1" fill="#EF4444" />
        <circle cx="142" cy="121.5" r="4.5" fill="#EF4444" stroke="#475569" strokeWidth="1.8" />
      </g>
    </g>
  );
}

export function PoopSvg({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Cocozinho fofo"
    >
      {/* Stink lines */}
      <path
        d="M 22 16 Q 19 11 23 7"
        fill="none"
        stroke="#84CC16"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M 32 13 Q 29 8 33 4"
        fill="none"
        stroke="#84CC16"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M 42 16 Q 39 11 43 7"
        fill="none"
        stroke="#84CC16"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Cute swirl layers */}
      <ellipse cx="32" cy="50" rx="22" ry="9" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
      <ellipse cx="32" cy="39" rx="16" ry="8" fill="#B45309" stroke="#451A03" strokeWidth="2.5" />
      <path
        d="M 22 32 C 22 23 31 18 35 17 C 33 22 38 25 41 29 C 43 32 39 35 32 35 C 25 35 22 34 22 32 Z"
        fill="#D97706"
        stroke="#451A03"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Cute eyes on poop */}
      <circle cx="27" cy="40" r="2.2" fill="#1E293B" />
      <circle cx="37" cy="40" r="2.2" fill="#1E293B" />
      <path
        d="M 29 44 Q 32 47 35 44"
        fill="none"
        stroke="#1E293B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
