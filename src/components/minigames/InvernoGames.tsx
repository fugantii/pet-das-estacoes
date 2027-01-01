"use client";

import React, { useState } from "react";
import type { CodigoMissao, TipoPet } from "@/lib/game";
import { PetSvg } from "../PetSvg";

interface MiniGameProps {
  codigo: CodigoMissao;
  tipoPet: TipoPet;
  onWin: () => void;
}

export function InvernoGames({ codigo, tipoPet, onWin }: MiniGameProps) {
  if (codigo === "inverno_boneco") {
    return <BonecoDeNeveGame onWin={onWin} />;
  }
  if (codigo === "inverno_chocolate") {
    return <ChocolateQuenteGame onWin={onWin} />;
  }
  return <CachecolGame tipoPet={tipoPet} onWin={onWin} />;
}

const PARTES_BONECO = [
  "⚪ Bola Grande (Base)",
  "⚪ Bola Média (Barriga)",
  "⛄ Cabeça + Cenoura 🥕",
  "🎩 Cartola e Cachecol 🧣",
];

function BonecoDeNeveGame({ onWin }: { onWin: () => void }) {
  const [etapa, setEtapa] = useState(0);

  function empilhar() {
    if (etapa >= 4) return;
    const novo = etapa + 1;
    setEtapa(novo);
    if (novo >= 4) {
      setTimeout(onWin, 450);
    }
  }

  return (
    <div className="space-y-4 text-center">
      <div className="inline-flex items-center gap-2 bg-sky-100 text-sky-800 font-bold text-sm px-4 py-1.5 rounded-full">
        <span>⛄ Partes montadas: {etapa} / 4</span>
      </div>

      {/* Live SVG Snowman Builder */}
      <div className="mx-auto w-56 h-48 rounded-3xl bg-gradient-to-b from-sky-200 to-white border-2 border-sky-200 flex items-center justify-center">
        <svg viewBox="0 0 180 170" className="w-44 h-44">
          <ellipse cx="90" cy="156" rx="64" ry="10" fill="#BAE6FD" />
          {etapa >= 1 && (
            <circle cx="90" cy="126" r="32" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="2.5" />
          )}
          {etapa >= 2 && (
            <circle cx="90" cy="84" r="24" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="2.5" />
          )}
          {etapa >= 3 && (
            <g>
              <circle cx="90" cy="49" r="18" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="2.5" />
              <circle cx="84" cy="45" r="2.2" fill="#1E293B" />
              <circle cx="96" cy="45" r="2.2" fill="#1E293B" />
              <polygon points="90,48 106,52 90,54" fill="#F97316" />
            </g>
          )}
          {etapa >= 4 && (
            <g>
              <rect x="74" y="64" width="32" height="8" rx="4" fill="#EF4444" />
              <rect x="96" y="67" width="7" height="18" rx="3" fill="#EF4444" />
              <rect x="72" y="30" width="36" height="5" rx="2" fill="#1E293B" />
              <rect x="78" y="13" width="24" height="18" rx="2" fill="#1E293B" />
              <rect x="78" y="25" width="24" height="4" fill="#EF4444" />
            </g>
          )}
        </svg>
      </div>

      {etapa < 4 && (
        <button
          type="button"
          onClick={empilhar}
          className="rounded-2xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-500 hover:to-blue-600 text-white font-display font-bold text-base px-6 py-3 shadow-md active:scale-95 transition cursor-pointer"
        >
          Empilhar: {PARTES_BONECO[etapa]}
        </button>
      )}
    </div>
  );
}

function ChocolateQuenteGame({ onWin }: { onWin: () => void }) {
  const [leite, setLeite] = useState(false);
  const [cacau, setCacau] = useState(false);
  const [marshmallows, setMarshmallows] = useState(0);

  function adicionarMarshmallow() {
    if (!leite || !cacau || marshmallows >= 4) return;
    const next = marshmallows + 1;
    setMarshmallows(next);
    if (next >= 4) {
      setTimeout(onWin, 400);
    }
  }

  return (
    <div className="space-y-4 text-center">
      <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-900 font-bold text-sm px-4 py-1.5 rounded-full">
        <span>
          ☕ {!leite ? "Passo 1: Leite" : !cacau ? "Passo 2: Cacau" : `Passo 3: Marshmallows ${marshmallows}/4`}
        </span>
      </div>

      {/* Mug Illustration */}
      <div className="mx-auto w-44 h-36 flex flex-col items-center justify-center">
        <div className="flex gap-1 mb-1 min-h-7">
          {Array.from({ length: marshmallows }).map((_, idx) => (
            <span key={idx} className="text-xl animate-bounce">
              ☁️
            </span>
          ))}
        </div>
        <div className="relative w-28 h-24 rounded-b-3xl rounded-t-xl border-4 border-sky-300 bg-white overflow-hidden shadow-md">
          {leite && !cacau && (
            <div className="absolute bottom-0 inset-x-0 h-16 bg-amber-50 transition-all" />
          )}
          {cacau && (
            <div className="absolute bottom-0 inset-x-0 h-16 bg-amber-900 transition-all" />
          )}
        </div>
      </div>

      {!leite ? (
        <button
          type="button"
          onClick={() => setLeite(true)}
          className="rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-display font-bold text-base px-6 py-3 shadow-md active:scale-95 cursor-pointer"
        >
          1. Colocar Leite Quentinho 🥛
        </button>
      ) : !cacau ? (
        <button
          type="button"
          onClick={() => setCacau(true)}
          className="rounded-2xl bg-amber-700 hover:bg-amber-800 text-white font-display font-bold text-base px-6 py-3 shadow-md active:scale-95 cursor-pointer"
        >
          2. Misturar Chocolate 🍫
        </button>
      ) : (
        <button
          type="button"
          onClick={adicionarMarshmallow}
          disabled={marshmallows >= 4}
          className="rounded-2xl bg-pink-500 hover:bg-pink-600 text-white font-display font-bold text-base px-6 py-3 shadow-md active:scale-95 cursor-pointer"
        >
          3. Jogar Marshmallow! ☁️ ({marshmallows}/4)
        </button>
      )}
    </div>
  );
}

const CORES_CACHECOL = [
  { id: "vermelho", nome: "Vermelho Natal", classe: "bg-rose-500 border-rose-700" },
  { id: "azul", nome: "Azul Polar", classe: "bg-sky-500 border-sky-700" },
  { id: "roxo", nome: "Lilás Mágico", classe: "bg-violet-500 border-violet-700" },
];

const PASSOS_ENROLAR = [
  "1. Passar pelo pescoço 🧣",
  "2. Cruzar bem quentinho ✨",
  "3. Dar um lacinho fofo! 🎀",
];

function CachecolGame({
  tipoPet,
  onWin,
}: {
  tipoPet: TipoPet;
  onWin: () => void;
}) {
  const [cor, setCor] = useState<(typeof CORES_CACHECOL)[number] | null>(null);
  const [passo, setPasso] = useState(0);

  function avancarPasso() {
    if (passo >= 3) return;
    const novo = passo + 1;
    setPasso(novo);
    if (novo >= 3) {
      setTimeout(onWin, 450);
    }
  }

  return (
    <div className="space-y-4 text-center">
      {!cor ? (
        <>
          <p className="text-sm font-bold text-slate-600">
            Escolha a cor do cachecol quentinho para o seu bichinho!
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {CORES_CACHECOL.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCor(c)}
                className="rounded-2xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 p-3 flex flex-col items-center gap-2 cursor-pointer transition active:scale-95"
              >
                <span className={`w-10 h-4 rounded-full border-2 ${c.classe}`} />
                <span className="font-bold text-xs text-slate-700">{c.nome}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="relative mx-auto w-52 h-52 rounded-3xl bg-gradient-to-b from-blue-100 to-white border-2 border-sky-200 flex items-center justify-center">
            <PetSvg
              tipo={tipoPet}
              animacao={passo >= 3 ? "feliz" : "idle"}
              className="w-44 h-44"
            />
            {passo >= 1 && (
              <div
                className={`absolute top-[60%] left-1/2 -translate-x-1/2 w-24 h-5 rounded-full border-2 shadow-sm transition-all ${cor.classe}`}
              />
            )}
            {passo >= 2 && (
              <div
                className={`absolute top-[64%] left-[55%] w-5 h-10 rounded-b-lg border-2 shadow-sm transition-all ${cor.classe}`}
              />
            )}
            {passo >= 3 && (
              <span className="absolute top-[57%] left-[44%] text-xl animate-bounce">
                🎀
              </span>
            )}
          </div>

          {passo < 3 && (
            <button
              type="button"
              onClick={avancarPasso}
              className="rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white font-display font-bold text-base px-6 py-3 shadow-md active:scale-95 cursor-pointer"
            >
              {PASSOS_ENROLAR[passo]}
            </button>
          )}
        </>
      )}
    </div>
  );
}
