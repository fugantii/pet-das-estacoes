"use client";

import React, { useEffect, useState } from "react";
import type { CodigoMissao } from "@/lib/game";

interface MiniGameProps {
  codigo: CodigoMissao;
  onWin: () => void;
}

export function PrimaveraGames({ codigo, onWin }: MiniGameProps) {
  if (codigo === "primavera_flores") {
    return <PlantarFloresGame onWin={onWin} />;
  }
  if (codigo === "primavera_borboletas") {
    return <CapturarBorboletasGame onWin={onWin} />;
  }
  return <PiqueniqueGame onWin={onWin} />;
}

const FLORES_EMOJIS = ["🌷", "🌸", "🌻", "🌺", "🌼"];

function PlantarFloresGame({ onWin }: { onWin: () => void }) {
  const [vasos, setVasos] = useState<Array<"vazio" | "semente" | "flor">>([
    "vazio",
    "vazio",
    "vazio",
    "vazio",
    "vazio",
  ]);

  const floresProntas = vasos.filter((v) => v === "flor").length;

  function tocarVaso(index: number) {
    setVasos((prev) => {
      const next = [...prev];
      if (next[index] === "vazio") {
        next[index] = "semente";
      } else if (next[index] === "semente") {
        next[index] = "flor";
      }
      if (next.every((v) => v === "flor")) {
        setTimeout(onWin, 350);
      }
      return next;
    });
  }

  return (
    <div className="space-y-4 text-center">
      <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 font-bold text-sm px-4 py-1.5 rounded-full">
        <span>🌷 Flores mágicas: {floresProntas} / 5</span>
      </div>
      <p className="text-sm font-bold text-slate-600">
        Toque em cada vasinho uma vez para plantar a semente 🌱 e mais uma vez para regar 💧!
      </p>

      <div className="grid grid-cols-5 gap-2 sm:gap-3 bg-gradient-to-b from-sky-100 to-emerald-200 rounded-3xl p-4 border-2 border-emerald-200">
        {vasos.map((estado, i) => (
          <button
            key={i}
            type="button"
            onClick={() => tocarVaso(i)}
            className={`h-28 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer active:scale-95 ${
              estado === "flor"
                ? "bg-white border-pink-300 shadow-md scale-[1.03]"
                : estado === "semente"
                ? "bg-amber-50 border-sky-300 shadow-sm hover:bg-sky-50"
                : "bg-amber-100/80 border-amber-300 hover:bg-amber-50"
            }`}
          >
            <span className="text-3xl sm:text-4xl transition-transform">
              {estado === "vazio"
                ? "🪴"
                : estado === "semente"
                ? "🌱"
                : FLORES_EMOJIS[i]}
            </span>
            <span className="text-[11px] font-extrabold text-slate-600">
              {estado === "vazio"
                ? "Plantar"
                : estado === "semente"
                ? "Regar 💧"
                : "Linda!"}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

interface Borboleta {
  id: number;
  x: number;
  y: number;
  cor: string;
}

const CORES_BORBOLETA = [
  "bg-pink-200/80 border-pink-400",
  "bg-sky-200/80 border-sky-400",
  "bg-amber-200/80 border-amber-400",
  "bg-purple-200/80 border-purple-400",
  "bg-emerald-200/80 border-emerald-400",
];

function CapturarBorboletasGame({ onWin }: { onWin: () => void }) {
  const [capturadas, setCapturadas] = useState(0);
  const [borboletas, setBorboletas] = useState<Borboleta[]>(() =>
    [0, 1, 2, 3].map((id) => ({
      id,
      x: 15 + id * 20,
      y: 25 + (id % 2) * 35,
      cor: CORES_BORBOLETA[id],
    }))
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setBorboletas((prev) =>
        prev.map((b) => ({
          ...b,
          x: Math.max(8, Math.min(84, b.x + (Math.random() * 34 - 17))),
          y: Math.max(10, Math.min(76, b.y + (Math.random() * 34 - 17))),
        }))
      );
    }, 950);
    return () => clearInterval(interval);
  }, []);

  function capturar(id: number) {
    setCapturadas((prev) => {
      const novo = prev + 1;
      if (novo >= 5) {
        setTimeout(onWin, 300);
      }
      return novo;
    });

    setBorboletas((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              x: 10 + Math.random() * 75,
              y: 12 + Math.random() * 68,
              cor: CORES_BORBOLETA[Math.floor(Math.random() * CORES_BORBOLETA.length)],
            }
          : b
      )
    );
  }

  return (
    <div className="space-y-3 text-center">
      <div className="inline-flex items-center gap-2 bg-pink-100 text-pink-800 font-bold text-sm px-4 py-1.5 rounded-full">
        <span>🦋 Capturadas: {Math.min(5, capturadas)} / 5</span>
      </div>
      <p className="text-sm font-bold text-slate-600">
        Clique ou toque nas borboletas voando pelo jardim!
      </p>

      <div className="relative h-60 w-full rounded-3xl overflow-hidden bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-200 border-2 border-sky-200 select-none">
        <div className="absolute bottom-0 inset-x-0 h-12 bg-emerald-400/70 rounded-t-[50%]" />
        {borboletas.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => capturar(b.id)}
            style={{ left: `${b.x}%`, top: `${b.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full border-2 ${b.cor} flex items-center justify-center text-3xl shadow-md transition-all duration-1000 ease-in-out hover:scale-110 active:scale-90 cursor-pointer`}
            aria-label="Capturar borboleta"
          >
            🦋
          </button>
        ))}
      </div>
    </div>
  );
}

const ITENS_PIQUENIQUE = [
  { id: "morango", emoji: "🍓", nome: "Morangos" },
  { id: "sanduiche", emoji: "🥪", nome: "Sanduíche" },
  { id: "suco", emoji: "🧃", nome: "Suquinho" },
  { id: "bolinho", emoji: "🧁", nome: "Bolinho" },
];

function PiqueniqueGame({ onWin }: { onWin: () => void }) {
  const [naToalha, setNaToalha] = useState<string[]>([]);

  function colocarItem(id: string) {
    if (naToalha.includes(id)) return;
    const novo = [...naToalha, id];
    setNaToalha(novo);
    if (novo.length >= ITENS_PIQUENIQUE.length) {
      setTimeout(onWin, 400);
    }
  }

  return (
    <div className="space-y-4 text-center">
      <div className="inline-flex items-center gap-2 bg-teal-100 text-teal-800 font-bold text-sm px-4 py-1.5 rounded-full">
        <span>🧺 Itens na toalha: {naToalha.length} / 4</span>
      </div>
      <p className="text-sm font-bold text-slate-600">
        Toque nas comidinhas da cesta para arrumar o piquenique!
      </p>

      {/* Checkered Blanket */}
      <div className="mx-auto max-w-sm rounded-3xl p-4 bg-gradient-to-br from-rose-200 via-white to-rose-200 border-4 border-rose-300 shadow-inner">
        <div className="grid grid-cols-4 gap-2">
          {ITENS_PIQUENIQUE.map((item, idx) => {
            const colocado = naToalha.includes(item.id);
            return (
              <div
                key={idx}
                className={`h-16 rounded-2xl border-2 border-dashed flex items-center justify-center text-3xl transition-all ${
                  colocado
                    ? "bg-white border-emerald-400 scale-105 shadow-sm"
                    : "bg-white/50 border-rose-300"
                }`}
              >
                {colocado ? item.emoji : "?"}
              </div>
            );
          })}
        </div>
      </div>

      {/* Basket Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {ITENS_PIQUENIQUE.map((item) => {
          const usado = naToalha.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              disabled={usado}
              onClick={() => colocarItem(item.id)}
              className={`rounded-2xl py-3 px-2 border-2 font-bold text-xs flex flex-col items-center gap-1 transition cursor-pointer ${
                usado
                  ? "bg-slate-100 border-slate-200 text-slate-400 opacity-50"
                  : "bg-amber-50 border-amber-300 text-slate-700 hover:bg-amber-100 active:scale-95 shadow-sm"
              }`}
            >
              <span className="text-2xl">{item.emoji}</span>
              <span>{item.nome}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
