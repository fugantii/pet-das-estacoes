"use client";

import React, { useState } from "react";
import type { CodigoMissao, TipoPet } from "@/lib/game";
import { PetSvg } from "../PetSvg";

interface MiniGameProps {
  codigo: CodigoMissao;
  tipoPet: TipoPet;
  onWin: () => void;
}

export function VeraoGames({ codigo, tipoPet, onWin }: MiniGameProps) {
  if (codigo === "verao_picole") {
    return <PicoleGame onWin={onWin} />;
  }
  if (codigo === "verao_protetor") {
    return <ProtetorSolarGame tipoPet={tipoPet} onWin={onWin} />;
  }
  return <ConchinhasGame onWin={onWin} />;
}

const SABORES = [
  { id: "morango", nome: "Morango", emoji: "🍓", cor: "from-rose-400 to-red-500" },
  { id: "manga", nome: "Manga", emoji: "🥭", cor: "from-amber-400 to-orange-500" },
  { id: "melancia", nome: "Melancia", emoji: "🍉", cor: "from-pink-400 to-rose-500" },
  { id: "uva", nome: "Uva", emoji: "🍇", cor: "from-purple-400 to-violet-600" },
];

function PicoleGame({ onWin }: { onWin: () => void }) {
  const [sabor, setSabor] = useState<(typeof SABORES)[number] | null>(null);
  const [gelo, setGelo] = useState(0);

  function congelarMais() {
    if (!sabor || gelo >= 100) return;
    const novo = Math.min(100, gelo + 25);
    setGelo(novo);
    if (novo >= 100) {
      setTimeout(onWin, 400);
    }
  }

  return (
    <div className="space-y-4 text-center">
      {!sabor ? (
        <>
          <p className="text-sm font-bold text-slate-600">
            1. Escolha o sabor delicioso do seu picolé!
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {SABORES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSabor(s)}
                className="rounded-2xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 p-3 flex flex-col items-center gap-1 cursor-pointer transition active:scale-95 shadow-sm"
              >
                <span className="text-3xl">{s.emoji}</span>
                <span className="font-bold text-sm text-slate-700">{s.nome}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="inline-flex items-center gap-2 bg-cyan-100 text-cyan-800 font-bold text-sm px-4 py-1.5 rounded-full">
            <span>❄️ Congelando ({sabor.emoji} {sabor.nome}): {gelo}%</span>
          </div>

          <div className="flex flex-col items-center gap-3 py-2">
            {/* Popsicle Graphic */}
            <div className="relative flex flex-col items-center">
              <div
                className={`w-20 h-28 rounded-t-full rounded-b-xl bg-gradient-to-b ${sabor.cor} border-4 border-white shadow-lg flex items-center justify-center text-3xl transition-transform ${
                  gelo >= 100 ? "scale-110 ring-4 ring-cyan-300" : ""
                }`}
              >
                {gelo >= 100 ? "❄️" : sabor.emoji}
              </div>
              <div className="w-4 h-10 bg-amber-200 border-2 border-amber-400 rounded-b-lg -mt-1" />
            </div>

            <div className="w-full max-w-xs h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-cyan-500 transition-all duration-300"
                style={{ width: `${gelo}%` }}
              />
            </div>

            <button
              type="button"
              onClick={congelarMais}
              disabled={gelo >= 100}
              className="rounded-2xl bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-500 hover:to-sky-600 text-white font-display font-bold text-lg px-6 py-3 shadow-md active:scale-95 transition cursor-pointer"
            >
              {gelo >= 100 ? "Picolé Prontinho! 🍧" : "Soprar Vento Gelado! ❄️"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const PONTOS_PROTETOR = [
  { id: "testa", left: "48%", top: "24%", label: "Testa" },
  { id: "bochechaE", left: "34%", top: "48%", label: "Bochecha" },
  { id: "bochechaD", left: "64%", top: "48%", label: "Bochecha" },
  { id: "nariz", left: "49%", top: "44%", label: "Nariz" },
  { id: "barriga", left: "50%", top: "73%", label: "Barriguinha" },
];

function ProtetorSolarGame({
  tipoPet,
  onWin,
}: {
  tipoPet: TipoPet;
  onWin: () => void;
}) {
  const [protegidos, setProtegidos] = useState<string[]>([]);

  function passarProtetor(id: string) {
    if (protegidos.includes(id)) return;
    const next = [...protegidos, id];
    setProtegidos(next);
    if (next.length >= PONTOS_PROTETOR.length) {
      setTimeout(onWin, 400);
    }
  }

  return (
    <div className="space-y-3 text-center">
      <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-800 font-bold text-sm px-4 py-1.5 rounded-full">
        <span>🧴 Pontinhos protegidos: {protegidos.length} / 5</span>
      </div>
      <p className="text-sm font-bold text-slate-600">
        Toque nos círculos amarelos para passar protetor solar no bichinho!
      </p>

      <div className="relative mx-auto w-56 h-56 rounded-3xl bg-gradient-to-b from-sky-200 to-amber-100 border-4 border-amber-200 flex items-center justify-center">
        <PetSvg
          tipo={tipoPet}
          animacao={protegidos.length >= 5 ? "feliz" : "idle"}
          className="w-48 h-48"
        />
        {PONTOS_PROTETOR.map((pt) => {
          const ok = protegidos.includes(pt.id);
          return (
            <button
              key={pt.id}
              type="button"
              onClick={() => passarProtetor(pt.id)}
              style={{ left: pt.left, top: pt.top }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-2 flex items-center justify-center text-lg transition-all cursor-pointer ${
                ok
                  ? "bg-white/95 border-emerald-400 scale-95 shadow"
                  : "bg-amber-300/90 border-white animate-pulse hover:scale-110 shadow-md"
              }`}
              aria-label={`Passar protetor em ${pt.label}`}
            >
              {ok ? "✨" : "🧴"}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const CONCHINHAS = [
  { id: 1, left: "14%", top: "68%", emoji: "🐚" },
  { id: 2, left: "34%", top: "48%", emoji: "🦪" },
  { id: 3, left: "54%", top: "74%", emoji: "🐚" },
  { id: 4, left: "72%", top: "42%", emoji: "⭐" },
  { id: 5, left: "86%", top: "70%", emoji: "🐚" },
];

function ConchinhasGame({ onWin }: { onWin: () => void }) {
  const [pegas, setPegas] = useState<number[]>([]);

  function pegarConcha(id: number) {
    if (pegas.includes(id)) return;
    const next = [...pegas, id];
    setPegas(next);
    if (next.length >= CONCHINHAS.length) {
      setTimeout(onWin, 350);
    }
  }

  return (
    <div className="space-y-3 text-center">
      <div className="inline-flex items-center gap-2 bg-cyan-100 text-cyan-800 font-bold text-sm px-4 py-1.5 rounded-full">
        <span>🐚 Conchinhas no balde: {pegas.length} / 5</span>
      </div>
      <p className="text-sm font-bold text-slate-600">
        Mergulhe e toque nas 5 conchinhas brilhando no fundo do mar!
      </p>

      <div className="relative h-60 w-full rounded-3xl overflow-hidden bg-gradient-to-b from-cyan-400 via-sky-500 to-blue-700 border-2 border-cyan-300 select-none">
        {/* Decorative swimming fish */}
        <span className="absolute left-6 top-8 text-2xl animate-cloud-drift">🐠</span>
        <span
          className="absolute right-8 top-14 text-2xl animate-cloud-drift"
          style={{ animationDelay: "2s" }}
        >
          🐡
        </span>
        {/* Ocean floor sand */}
        <div className="absolute bottom-0 inset-x-0 h-16 bg-amber-200/90 rounded-t-[40%]" />

        {CONCHINHAS.map((c) => {
          const coletada = pegas.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              disabled={coletada}
              onClick={() => pegarConcha(c.id)}
              style={{ left: c.left, top: c.top }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center text-3xl transition-all cursor-pointer ${
                coletada
                  ? "scale-0 opacity-0"
                  : "bg-white/25 hover:bg-white/45 border-2 border-white/70 animate-bounce shadow-lg"
              }`}
            >
              {c.emoji}
            </button>
          );
        })}
      </div>
    </div>
  );
}
