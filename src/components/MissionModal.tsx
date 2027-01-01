"use client";

import React, { useRef, useState } from "react";
import { X, Sparkles, Trophy } from "lucide-react";
import { ESTACOES_CONFIG, type MissaoDefinicao, type TipoPet } from "@/lib/game";
import { PrimaveraGames } from "./minigames/PrimaveraGames";
import { VeraoGames } from "./minigames/VeraoGames";
import { OutonoGames } from "./minigames/OutonoGames";
import { InvernoGames } from "./minigames/InvernoGames";

interface MissionModalProps {
  missao: MissaoDefinicao;
  tipoPet: TipoPet;
  nomePet: string;
  salvando: boolean;
  onCompletar: (missao: MissaoDefinicao) => Promise<void>;
  onFechar: () => void;
}

export function MissionModal({
  missao,
  tipoPet,
  nomePet,
  salvando,
  onCompletar,
  onFechar,
}: MissionModalProps) {
  const [venceu, setVenceu] = useState(false);
  const completedRef = useRef(false);
  const estInfo = ESTACOES_CONFIG[missao.estacao];

  async function handleWin() {
    if (completedRef.current) return;
    completedRef.current = true;
    setVenceu(true);
    await onCompletar(missao);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] select-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-missao-modal"
    >
      <div className="w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-white rounded-[2rem] border-4 border-white shadow-2xl">
        {/* Modal Header */}
        <div
          className={`bg-gradient-to-r ${estInfo.gradientePalco} px-5 py-4 flex items-center justify-between border-b-2 border-white`}
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl bg-white/80 rounded-2xl w-12 h-12 flex items-center justify-center shadow-sm">
              {missao.emoji}
            </span>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                Missão de {estInfo.nome}
              </span>
              <h2
                id="titulo-missao-modal"
                className="font-display text-lg sm:text-xl font-bold text-slate-800 leading-tight"
              >
                {missao.titulo}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onFechar}
            disabled={salvando}
            className="w-9 h-9 rounded-full bg-white/80 hover:bg-white text-slate-600 flex items-center justify-center shadow-sm cursor-pointer"
            aria-label="Fechar missão"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6">
          {!venceu ? (
            <>
              {missao.estacao === "primavera" && (
                <PrimaveraGames codigo={missao.codigo} onWin={handleWin} />
              )}
              {missao.estacao === "verao" && (
                <VeraoGames
                  codigo={missao.codigo}
                  tipoPet={tipoPet}
                  onWin={handleWin}
                />
              )}
              {missao.estacao === "outono" && (
                <OutonoGames codigo={missao.codigo} onWin={handleWin} />
              )}
              {missao.estacao === "inverno" && (
                <InvernoGames
                  codigo={missao.codigo}
                  tipoPet={tipoPet}
                  onWin={handleWin}
                />
              )}
            </>
          ) : (
            <div className="py-5 text-center space-y-4">
              <div className="mx-auto w-20 h-20 rounded-full bg-amber-100 border-4 border-amber-300 flex items-center justify-center text-4xl animate-bounce shadow-md">
                🎉
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-slate-800">
                  Missão Concluída!
                </h3>
                <p className="text-sm font-bold text-slate-600 mt-1">
                  {nomePet} está pulando de alegria!
                </p>
              </div>

              <div className="inline-flex items-center gap-3 bg-gradient-to-r from-amber-100 to-yellow-100 border-2 border-amber-300 rounded-2xl px-5 py-2.5 font-display font-bold text-amber-900 shadow-sm">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <span>+{missao.recompensaXp} XP</span>
                <span>•</span>
                <span>+{missao.recompensaMoedas} 🪙</span>
              </div>

              <div>
                <button
                  type="button"
                  disabled={salvando}
                  onClick={onFechar}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-white font-display font-bold text-lg px-7 py-3 shadow-md active:scale-95 transition cursor-pointer disabled:opacity-60"
                >
                  <Trophy className="w-5 h-5" />
                  <span>{salvando ? "Salvando..." : "Voltar para o Bichinho!"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
