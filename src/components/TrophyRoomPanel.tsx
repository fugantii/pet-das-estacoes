"use client";

import React from "react";
import { Award, CheckCircle2, Crown, Lock, Sparkles, Trophy } from "lucide-react";
import {
  ACESSORIOS_CATALOG,
  CONQUISTAS_SECRETAS_CATALOG,
  ESTACOES_CONFIG,
  ESTACOES_LISTA,
  getMissoesDaEstacao,
  PREMIO_CONQUISTA_MOEDAS,
  TROFEU_CAMPEONATO_CODIGO,
  type CodigoConquistaSecreta,
  type Estacao,
  type ItemInventario,
  type ProgressoMissoesMapa,
  type RecordeCorrida,
} from "@/lib/game";

interface TrophyRoomPanelProps {
  missoes: ProgressoMissoesMapa;
  inventario: ItemInventario[];
  recordeCorrida?: RecordeCorrida;
  conquistasSecretas?: CodigoConquistaSecreta[];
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
  recordeCorrida,
  conquistasSecretas = [],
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
  const tacaInventario =
    inventario.find((i) => i.codigo_item === TROFEU_CAMPEONATO_CODIGO)
      ?.quantidade ?? 0;
  const campeonatosVencidos = Math.max(
    recordeCorrida?.campeonatos_vencidos ?? 0,
    tacaInventario
  );
  const melhorPontuacaoCamp =
    recordeCorrida?.melhor_pontuacao_campeonato ?? 0;
  const temTaca = campeonatosVencidos > 0;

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

      {/* Featured Trophy: Taça das 4 Estações (Copa de Kart) */}
      <div
        className={`rounded-3xl border-2 p-4 flex items-center gap-4 transition ${
          temTaca
            ? "bg-gradient-to-r from-amber-100 via-yellow-50 to-orange-100 border-amber-400 shadow-md"
            : "bg-slate-50/95 border-slate-200"
        }`}
      >
        <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 flex items-center justify-center">
          <Taca4EstacoesSvg conquistada={temTaca} />
          {!temTaca && (
            <span className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-slate-500">
              <Lock className="w-3.5 h-3.5" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <h3 className="font-display font-bold text-base sm:text-lg text-slate-800 flex items-center gap-1.5">
              <span>Taça das 4 Estações</span>
              {temTaca && <Sparkles className="w-4 h-4 text-amber-500" />}
            </h3>
            {temTaca && (
              <span className="text-xs font-extrabold bg-gradient-to-r from-amber-400 to-orange-400 text-amber-950 px-2.5 py-0.5 rounded-full shadow-xs">
                {campeonatosVencidos}x Campeão 🏆
              </span>
            )}
          </div>

          {temTaca ? (
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Copa das 4 Estações vencida {campeonatosVencidos}{" "}
                  {campeonatosVencidos === 1 ? "vez" : "vezes"}!
                </span>
              </p>
              {melhorPontuacaoCamp > 0 && (
                <p className="text-[11px] font-extrabold text-amber-800">
                  🏎️ Melhor pontuação no Campeonato: {melhorPontuacaoCamp} pts
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs font-semibold text-slate-500">
              Complete as 4 pistas seguidas (Primavera → Verão → Outono → Inverno) no{" "}
              <strong className="text-amber-700">Campeonato de Kart</strong> para conquistar esta taça brilhante!
            </p>
          )}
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

      {/* Conquistas Secretas */}
      <div className="pt-3 border-t-2 border-slate-100 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-800 flex items-center gap-2">
              <span>🔮</span>
              <span>Conquistas Secretas</span>
            </h3>
            <p className="text-xs font-bold text-slate-500">
              Descubra os mistérios secretos para ganhar +{PREMIO_CONQUISTA_MOEDAS} Moedas em cada um!
            </p>
          </div>
          <span className="text-xs font-extrabold bg-violet-100 text-violet-800 border border-violet-300 px-3 py-1 rounded-full">
            {conquistasSecretas.length}/{CONQUISTAS_SECRETAS_CATALOG.length} descobertas
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {CONQUISTAS_SECRETAS_CATALOG.map((conq) => {
            const desbloqueada = conquistasSecretas.includes(conq.codigo);
            return (
              <div
                key={conq.codigo}
                className={`rounded-2xl border-2 p-3.5 flex items-center gap-3 transition ${
                  desbloqueada
                    ? `bg-gradient-to-br ${conq.corBadge} shadow-sm`
                    : "bg-slate-50/90 border-slate-200"
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shrink-0 ${
                    desbloqueada
                      ? "bg-white border-amber-300 text-2xl shadow-xs"
                      : "bg-slate-200/80 border-slate-300 text-slate-500"
                  }`}
                >
                  {desbloqueada ? (
                    <span>{conq.emoji}</span>
                  ) : (
                    <div className="flex flex-col items-center leading-none">
                      <Lock className="w-4 h-4" />
                      <span className="font-display font-bold text-[10px] mt-0.5">
                        ???
                      </span>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="font-display font-bold text-sm text-slate-800 truncate">
                      {desbloqueada ? conq.titulo : "Mistério Secreto ???"}
                    </h4>
                    {desbloqueada && (
                      <span className="text-[10px] font-extrabold bg-emerald-500 text-white px-2 py-0.5 rounded-full shrink-0">
                        +{PREMIO_CONQUISTA_MOEDAS} 🪙
                      </span>
                    )}
                  </div>

                  {desbloqueada ? (
                    <p className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{conq.dica}</span>
                    </p>
                  ) : (
                    <p className="text-xs font-semibold text-slate-500">
                      <strong className="text-violet-700">Dica:</strong> {conq.dica}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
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

export function Taca4EstacoesSvg({
  conquistada = true,
  className = "w-full h-full",
}: {
  conquistada?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`${className} ${
        conquistada ? "drop-shadow-[0_6px_12px_rgba(245,158,11,0.45)]" : "opacity-45 grayscale"
      }`}
      role="img"
      aria-label="Taça das 4 Estações"
    >
      <defs>
        <linearGradient id="cupGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="cupShine" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Sparkles */}
      {conquistada && (
        <g fill="#FDE047">
          <path d="M18 22 L20 28 L26 30 L20 32 L18 38 L16 32 L10 30 L16 28 Z" />
          <path d="M102 18 L104 23 L109 25 L104 27 L102 32 L100 27 L95 25 L100 23 Z" />
          <circle cx="96" cy="56" r="2.5" fill="#FFFBEB" />
          <circle cx="24" cy="54" r="2" fill="#FFFBEB" />
        </g>
      )}

      {/* Left & Right Handles */}
      <path
        d="M32 30 C14 30 14 58 34 60"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M88 30 C106 30 106 58 86 60"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="7"
        strokeLinecap="round"
      />

      {/* Cup Bowl */}
      <path
        d="M30 22 H90 L84 58 C82 72 72 80 60 80 C48 80 38 72 36 58 Z"
        fill="url(#cupGold)"
        stroke="#B45309"
        strokeWidth="2.5"
      />

      {/* Shine highlight */}
      <path
        d="M37 26 H50 L47 56 C46 65 50 72 55 75 C46 74 40 66 39 56 Z"
        fill="url(#cupShine)"
      />

      {/* Rim */}
      <rect
        x="26"
        y="17"
        width="68"
        height="8"
        rx="4"
        fill="#FDE047"
        stroke="#B45309"
        strokeWidth="2"
      />

      {/* 4 Seasonal Gems on the Cup */}
      <circle cx="44" cy="40" r="5" fill="#EC4899" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="55" cy="40" r="5" fill="#F97316" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="65" cy="40" r="5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="76" cy="40" r="5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.5" />

      {/* Center Star */}
      <polygon
        points="60,49 63,56 71,56 65,61 67,68 60,64 53,68 55,61 49,56 57,56"
        fill="#FFFBEB"
        stroke="#B45309"
        strokeWidth="1.2"
      />

      {/* Stem */}
      <rect x="54" y="79" width="12" height="16" rx="3" fill="url(#cupGold)" stroke="#B45309" strokeWidth="2" />

      {/* Pedestal Base */}
      <path
        d="M36 95 H84 L88 107 H32 Z"
        fill="#78350F"
        stroke="#451A03"
        strokeWidth="2"
      />
      <rect x="44" y="98" width="32" height="6" rx="2" fill="#FDE047" />
    </svg>
  );
}
