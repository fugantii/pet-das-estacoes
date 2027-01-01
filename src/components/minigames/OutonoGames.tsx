"use client";

import React, { useEffect, useState } from "react";
import type { CodigoMissao } from "@/lib/game";

interface MiniGameProps {
  codigo: CodigoMissao;
  onWin: () => void;
}

export function OutonoGames({ codigo, onWin }: MiniGameProps) {
  if (codigo === "outono_folhas") {
    return <FolhasCaindoGame onWin={onWin} />;
  }
  if (codigo === "outono_macas") {
    return <ColherMacasGame onWin={onWin} />;
  }
  return <SopinhaGame onWin={onWin} />;
}

interface FolhaCaindo {
  id: number;
  x: number;
  y: number;
  emoji: string;
}

function FolhasCaindoGame({ onWin }: { onWin: () => void }) {
  const [juntadas, setJuntadas] = useState(0);
  const [folhas, setFolhas] = useState<FolhaCaindo[]>(() =>
    [0, 1, 2, 3].map((id) => ({
      id,
      x: 15 + id * 22,
      y: (id * 20) % 70,
      emoji: id % 2 === 0 ? "🍂" : "🍁",
    }))
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setFolhas((prev) =>
        prev.map((f) => {
          const nextY = f.y + 4.5;
          if (nextY > 90) {
            return {
              ...f,
              y: 5,
              x: 12 + Math.random() * 76,
            };
          }
          return {
            ...f,
            y: nextY,
            x: Math.max(10, Math.min(88, f.x + (Math.random() * 6 - 3))),
          };
        })
      );
    }, 110);
    return () => clearInterval(timer);
  }, []);

  function pegarFolha(id: number) {
    setJuntadas((prev) => {
      const novo = prev + 1;
      if (novo >= 6) {
        setTimeout(onWin, 300);
      }
      return novo;
    });

    setFolhas((prev) =>
      prev.map((f) =>
        f.id === id
          ? {
              ...f,
              y: 4,
              x: 12 + Math.random() * 76,
              emoji: Math.random() > 0.5 ? "🍂" : "🍁",
            }
          : f
      )
    );
  }

  return (
    <div className="space-y-3 text-center">
      <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-800 font-bold text-sm px-4 py-1.5 rounded-full">
        <span>🍂 Folhas na cesta: {Math.min(6, juntadas)} / 6</span>
      </div>
      <p className="text-sm font-bold text-slate-600">
        Clique nas folhinhas secas que estão caindo da árvore!
      </p>

      <div className="relative h-60 w-full rounded-3xl overflow-hidden bg-gradient-to-b from-amber-200 via-orange-100 to-amber-300 border-2 border-orange-200 select-none">
        <div className="absolute top-0 inset-x-0 h-8 bg-orange-500/30 rounded-b-full" />
        <div className="absolute bottom-0 inset-x-0 h-10 bg-amber-600/45" />

        {folhas.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => pegarFolha(f.id)}
            style={{ left: `${f.x}%`, top: `${f.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/60 hover:bg-white border-2 border-orange-300 flex items-center justify-center text-3xl shadow-sm active:scale-90 transition-transform cursor-pointer"
            aria-label="Pegar folha seca"
          >
            {f.emoji}
          </button>
        ))}
      </div>
    </div>
  );
}

const MACAS_ARVORE = [
  { id: 1, left: "28%", top: "30%", emoji: "🍎" },
  { id: 2, left: "50%", top: "20%", emoji: "🍏" },
  { id: 3, left: "70%", top: "34%", emoji: "🍎" },
  { id: 4, left: "38%", top: "52%", emoji: "🍎" },
  { id: 5, left: "62%", top: "54%", emoji: "🍏" },
];

function ColherMacasGame({ onWin }: { onWin: () => void }) {
  const [colhidas, setColhidas] = useState<number[]>([]);

  function colher(id: number) {
    if (colhidas.includes(id)) return;
    const next = [...colhidas, id];
    setColhidas(next);
    if (next.length >= MACAS_ARVORE.length) {
      setTimeout(onWin, 350);
    }
  }

  return (
    <div className="space-y-3 text-center">
      <div className="inline-flex items-center gap-2 bg-red-100 text-red-800 font-bold text-sm px-4 py-1.5 rounded-full">
        <span>🍎 Maçãs colhidas: {colhidas.length} / 5</span>
      </div>
      <p className="text-sm font-bold text-slate-600">
        Toque nas 5 maçãs fresquinhas nos galhos do pomar!
      </p>

      <div className="relative h-60 w-full rounded-3xl overflow-hidden bg-gradient-to-b from-sky-100 to-amber-100 border-2 border-amber-200 flex items-end justify-center">
        {/* Tree trunk and canopy */}
        <div className="w-12 h-24 bg-amber-800 rounded-t-lg" />
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-64 h-44 rounded-full bg-gradient-to-b from-emerald-500 to-green-600 shadow-inner border-4 border-emerald-400" />

        {MACAS_ARVORE.map((m) => {
          const foi = colhidas.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              disabled={foi}
              onClick={() => colher(m.id)}
              style={{ left: m.left, top: m.top }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center text-3xl transition-all cursor-pointer ${
                foi
                  ? "translate-y-24 opacity-0 scale-50"
                  : "bg-white/30 hover:bg-white/60 hover:scale-110 active:scale-90 shadow"
              }`}
            >
              {m.emoji}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const INGREDIENTES_SOPA = [
  { id: "cenoura", emoji: "🥕", nome: "Cenoura" },
  { id: "abobora", emoji: "🎃", nome: "Abóbora" },
  { id: "batata", emoji: "🥔", nome: "Batata" },
  { id: "tempero", emoji: "🌿", nome: "Temperinho" },
];

function SopinhaGame({ onWin }: { onWin: () => void }) {
  const [naPanela, setNaPanela] = useState<string[]>([]);
  const [mexidas, setMexidas] = useState(0);

  const tudoNaPanela = naPanela.length >= INGREDIENTES_SOPA.length;

  function jogarIngrediente(id: string) {
    if (naPanela.includes(id)) return;
    setNaPanela((prev) => [...prev, id]);
  }

  function mexerSopa() {
    if (!tudoNaPanela || mexidas >= 4) return;
    const novo = mexidas + 1;
    setMexidas(novo);
    if (novo >= 4) {
      setTimeout(onWin, 350);
    }
  }

  return (
    <div className="space-y-4 text-center">
      <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-900 font-bold text-sm px-4 py-1.5 rounded-full">
        <span>
          {!tudoNaPanela
            ? `🍲 Ingredientes na panela: ${naPanela.length} / 4`
            : `🥄 Mexendo a sopa: ${mexidas} / 4`}
        </span>
      </div>

      {/* Soup Pot */}
      <div className="mx-auto w-44 h-32 relative flex flex-col items-center justify-end">
        <div className="text-2xl animate-bounce mb-1">
          {tudoNaPanela ? "♨️ 🍲 ♨️" : "🍲"}
        </div>
        <div className="w-36 h-20 rounded-b-3xl bg-gradient-to-b from-slate-600 to-slate-800 border-4 border-slate-500 flex items-center justify-center gap-1 text-xl shadow-lg">
          {naPanela.length === 0 ? (
            <span className="text-xs font-bold text-slate-300">Panela vazia</span>
          ) : (
            naPanela.map((id) => {
              const ing = INGREDIENTES_SOPA.find((x) => x.id === id);
              return <span key={id}>{ing?.emoji}</span>;
            })
          )}
        </div>
      </div>

      {!tudoNaPanela ? (
        <>
          <p className="text-sm font-bold text-slate-600">
            1. Coloque todos os legumes gostosos na panela!
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {INGREDIENTES_SOPA.map((ing) => {
              const usado = naPanela.includes(ing.id);
              return (
                <button
                  key={ing.id}
                  type="button"
                  disabled={usado}
                  onClick={() => jogarIngrediente(ing.id)}
                  className={`rounded-2xl py-2.5 px-2 border-2 font-bold text-xs flex flex-col items-center gap-1 transition cursor-pointer ${
                    usado
                      ? "bg-slate-100 border-slate-200 text-slate-400 opacity-50"
                      : "bg-orange-50 border-orange-300 text-slate-700 hover:bg-orange-100 active:scale-95"
                  }`}
                >
                  <span className="text-2xl">{ing.emoji}</span>
                  <span>{ing.nome}</span>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="space-y-2">
          <p className="text-sm font-bold text-slate-600">
            2. Agora mexa a sopinha até ficar bem quentinha!
          </p>
          <button
            type="button"
            onClick={mexerSopa}
            className="rounded-2xl bg-gradient-to-r from-orange-400 to-amber-500 hover:from-orange-500 hover:to-amber-600 text-white font-display font-bold text-lg px-6 py-3 shadow-md active:scale-95 transition cursor-pointer"
          >
            Mexer com a Colher! 🥄
          </button>
        </div>
      )}
    </div>
  );
}
