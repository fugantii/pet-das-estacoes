"use client";

import React from "react";
import { Award, CheckCircle2, Crown, Lock, Sparkles, Trophy } from "lucide-react";
import {
  ACESSORIOS_CATALOG,
  ESTACOES_CONFIG,
  ESTACOES_LISTA,
  getMissoesDaEstacao,
  type Estacao,
  type ItemInventario,
  type ProgressoMissoesMapa,
} from "@/lib/game";

interface TrophyRoomPanelProps {
  missoes: ProgressoMissoesMapa;
  inventario: ItemInventario[];
  nomeJogador: string;
  nomePet: string;
  estacaoAtual: Estacao;
  onIrParaEstacao: (estacao: Estacao) => void;
}

const MEDAL_COLORS: Record<
  Estacao,
  {
    ribbon: string;
    rim: string;
    face: string;
    cardBg: string;
    border: string;
  }
> = {
  primavera: {
    ribbon: "#EC4899",
    rim: "#F59E0B",
    face: "#FDE047",
    cardBg: "from-pink-50 to-emerald-50",
    border: "border-pink-300",
  },
  verao: {
    ribbon: "#0EA5E9",
    rim: "#F59E0B",
    face: "#FACC15",
    cardBg: "from-amber-50 to-cyan-50",
    border: "border-amber-300",
  },
  outono: {
    ribbon: "#EA580C",
    rim: "#D97706",
    face: "#FCD34D",
    cardBg: "from-orange-50 to-amber-50",
    border: "border-orange-300",
  },
  inverno: {
    ribbon: "#6366F1",
    rim: "#38BDF8",
    face: "#E0F2FE",
    cardBg: "from-sky-50 to-indigo-50",
    border: "border-sky-300",
  },
};

export function TrophyRoomPanel({
  missoes,
  inventario,
  nomeJogador,
  nomePet,
  estacaoAtual,
  onIrParaEstacao,
}: TrophyRoomPanelProps) {
  const totalMissoesCompletadas = ESTACOES_LISTA.reduce(
    (acc, est) => acc + (missoes[est]?.totalConcluidas ?? 0),
    0
  );
  const estacoesDesbloqueadas = ESTACOES_LISTA.filter(
    (est) => (missoes[est]?.trofeusMestre ?? 0) > 0
  ).length;
  const totalTrofeus = ESTACOES_LISTA.reduce(
    (acc, est) => acc + (missoes[est]?.trofeusMestre ?? 0),
    0
  );
  const acessoriosColecionados = ACESSORIOS_CATALOG.filter((a) =>
    inventario.some((i) => i.codigo_item === a.codigo && i.quantidade > 0)
  ).length;

  return (
    <section className="bg-white/95 backdrop-blur-md rounded-3xl border-4 border-white shadow-[0_12px_32px_rgba(15,23,42,0.1)] p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-500" />
            <span>Sala de Troféus do {nomeJogador}</span>
          </h2>
          <p className="text-xs font-bold text-slate-500">
            Todas as medalhas e conquistas de {nomeJogador} com {nomePet}!
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1.5 rounded-full text-xs font-extrabold">
          <Award className="w-4 h-4 text-amber-600" />
          {estacoesDesbloqueadas}/4 Medalhas das Estações
        </span>
      </div>

      {/* Big Summary Stats */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 border-2 border-violet-200 p-3 text-center">
          <p className="font-display text-2xl sm:text-3xl font-bold text-violet-900 leading-none">
            {totalMissoesCompletadas}
          </p>
          <p className="text-[11px] sm:text-xs font-extrabold text-violet-700 mt-1">
            Missões Completadas
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-amber-100 to-yellow-100 border-2 border-amber-200 p-3 text-center">
          <p className="font-display text-2xl sm:text-3xl font-bold text-amber-900 leading-none">
            {totalTrofeus}
          </p>
          <p className="text-[11px] sm:text-xs font-extrabold text-amber-700 mt-1">
            Medalhas Ganhas
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-sky-100 to-cyan-100 border-2 border-sky-200 p-3 text-center">
          <p className="font-display text-2xl sm:text-3xl font-bold text-sky-900 leading-none">
            {acessoriosColecionados}/{ACESSORIOS_CATALOG.length}
          </p>
          <p className="text-[11px] sm:text-xs font-extrabold text-sky-700 mt-1">
            Acessórios
          </p>
        </div>
      </div>

      {/* All 4 Seasons Master Celebration */}
      {estacoesDesbloqueadas === 4 && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 border-2 border-amber-400 p-3.5 flex items-center gap-3 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-white/80 flex items-center justify-center text-amber-600 shrink-0 shadow-sm">
            <Crown className="w-7 h-7 fill-amber-400" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-amber-950 flex items-center gap-1.5">
              <span>Guardião das 4 Estações!</span>
              <Sparkles className="w-4 h-4 text-amber-700" />
            </h3>
            <p className="text-xs font-bold text-amber-900">
              Incrível, {nomeJogador}! Você conquistou as medalhas de Primavera, Verão, Outono e Inverno!
            </p>
          </div>
        </div>
      )}

      {/* 4 Seasonal Medals Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {ESTACOES_LISTA.map((est) => {
          const cfg = ESTACOES_CONFIG[est];
          const prog = missoes[est];
          const totalDaEstacao = getMissoesDaEstacao(est).length;
          const feitasNoCiclo = prog?.concluidasNoCiclo.length ?? 0;
          const trofeus = prog?.trofeusMestre ?? 0;
          const totalEstacao = prog?.totalConcluidas ?? 0;
          const conquistada = trofeus > 0;
          const cores = MEDAL_COLORS[est];

          return (
            <div
              key={est}
              className={`rounded-2xl border-2 p-4 flex items-center gap-3.5 transition ${
                conquistada
                  ? `bg-gradient-to-br ${cores.cardBg} ${cores.border} shadow-sm`
                  : "bg-slate-50/90 border-slate-200"
              }`}
            >
              {/* Custom SVG Medal */}
              <div className="relative w-16 h-20 shrink-0 flex items-center justify-center">
                <MedalhaEstacaoSvg
                  estacao={est}
                  conquistada={conquistada}
                />
                {!conquistada && (
                  <span className="absolute bottom-1 right-0 w-6 h-6 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-slate-500">
                    <Lock className="w-3 h-3" />
                  </span>
                )}
              </div>

              {/* Medal Details */}
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <h3 className="font-display font-bold text-base text-slate-800 leading-tight">
                    {cfg.tituloMestre}
                  </h3>
                  {conquistada && (
                    <span className="text-[11px] font-extrabold bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full shrink-0">
                      {trofeus}x 🏆
                    </span>
                  )}
                </div>

                {conquistada ? (
                  <p className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Medalha conquistada! ({totalEstacao} missões)</span>
                  </p>
                ) : (
                  <p className="text-xs font-semibold text-slate-500">
                    Complete {totalDaEstacao} missões em {cfg.nome} ({feitasNoCiclo}/{totalDaEstacao})
                  </p>
                )}

                {/* Progress bar for current cycle */}
                <div className="w-full h-2.5 bg-white/80 rounded-full overflow-hidden border border-slate-200">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      conquistada
                        ? "bg-gradient-to-r from-amber-400 to-emerald-400"
                        : "bg-gradient-to-r from-sky-400 to-violet-400"
                    }`}
                    style={{
                      width: `${Math.max(
                        6,
                        Math.round((feitasNoCiclo / totalDaEstacao) * 100)
                      )}%`,
                    }}
                  />
                </div>

                {estacaoAtual !== est && (
                  <button
                    type="button"
                    onClick={() => onIrParaEstacao(est)}
                    className="text-[11px] font-extrabold text-sky-700 hover:text-sky-900 underline cursor-pointer"
                  >
                    Visitar {cfg.nome} {cfg.emoji}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function MedalhaEstacaoSvg({
  estacao,
  conquistada,
}: {
  estacao: Estacao;
  conquistada: boolean;
}) {
  const cores = MEDAL_COLORS[estacao];
  const emoji = ESTACOES_CONFIG[estacao].emoji;

  return (
    <svg
      viewBox="0 0 80 100"
      className={`w-full h-full ${conquistada ? "drop-shadow-md" : "opacity-45 grayscale"}`}
      role="img"
      aria-label={`Medalha de ${estacao}`}
    >
      {/* Ribbon */}
      <polygon points="22,4 38,4 44,38 28,38" fill={cores.ribbon} />
      <polygon points="58,4 42,4 36,38 52,38" fill={cores.ribbon} opacity="0.85" />

      {/* Medal Circle */}
      <circle cx="40" cy="62" r="28" fill={cores.rim} />
      <circle cx="40" cy="62" r="22" fill={cores.face} stroke="#FFFFFF" strokeWidth="2.5" />

      {/* Seasonal Symbol */}
      <text
        x="40"
        y="71"
        textAnchor="middle"
        fontSize="24"
      >
        {emoji}
      </text>
    </svg>
  );
}
