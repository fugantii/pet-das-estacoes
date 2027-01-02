"use client";

import React from "react";
import { Crown, Gamepad2, Play, Sparkles, Trophy, Wrench } from "lucide-react";
import {
  ESTACOES_CONFIG,
  PREMIO_CAMPEONATO_MOEDAS,
  type Estacao,
  type RecordeCorrida,
} from "@/lib/game";

interface ArcadeHubPanelProps {
  nomePet: string;
  estacaoAtual: Estacao;
  recordeCorrida?: RecordeCorrida;
  recordeRiverRaid: number;
  ocupado: boolean;
  onAbrirCorrida: (modo: "livre" | "campeonato" | "oficina") => void;
  onAbrirVoo: () => void;
}

export function ArcadeHubPanel({
  nomePet,
  estacaoAtual,
  recordeCorrida,
  recordeRiverRaid,
  ocupado,
  onAbrirCorrida,
  onAbrirVoo,
}: ArcadeHubPanelProps) {
  const estacaoInfo = ESTACOES_CONFIG[estacaoAtual];
  const melhorKart = recordeCorrida?.melhor_pontuacao ?? 0;
  const melhorDistancia = recordeCorrida?.melhor_distancia ?? 0;
  const campeonatosVencidos = recordeCorrida?.campeonatos_vencidos ?? 0;
  const melhorCamp = recordeCorrida?.melhor_pontuacao_campeonato ?? 0;

  return (
    <section className="space-y-3 pb-2">
      {/* Arcade Header Card */}
      <div className="bg-white/95 backdrop-blur-md rounded-3xl border-2 border-white shadow-[0_8px_24px_rgba(15,23,42,0.08)] px-4 py-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 bg-fuchsia-100 text-fuchsia-800 border border-fuchsia-200 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold mb-1">
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>Central de Jogos</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-800 leading-tight truncate">
            Fliperama do {nomePet}
          </h2>
          <p className="text-xs font-bold text-slate-600">
            Divirta-se e ganhe moedas e XP!
          </p>
        </div>

        <div className="shrink-0 bg-slate-100 border-2 border-slate-200 rounded-2xl px-3 py-2 text-center">
          <span className="text-xl block leading-none">{estacaoInfo.emoji}</span>
          <span className="font-display font-bold text-[11px] text-slate-700 mt-1 block">
            {estacaoInfo.nome}
          </span>
        </div>
      </div>

      {/* 1. FEATURED GOLDEN CARD: Copa das 4 Estações (Campeonato) */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-amber-400 bg-gradient-to-br from-amber-300 via-yellow-200 to-orange-300 shadow-[0_10px_28px_rgba(245,158,11,0.28)] p-4 sm:p-5">
        <div className="flex items-center gap-3.5">
          {/* Custom SVG Golden Trophy */}
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/80 border-2 border-amber-400 shadow-inner flex items-center justify-center p-1.5 shrink-0">
            <CopaCampeonatoSvg />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 bg-amber-950 text-amber-200 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                <Crown className="w-3 h-3 fill-amber-300 text-amber-300" />
                DESTAQUE
              </span>
              {campeonatosVencidos > 0 && (
                <span className="inline-flex items-center gap-1 bg-white/90 text-amber-950 border border-amber-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                  🏆 {campeonatosVencidos}x Campeão
                </span>
              )}
            </div>

            <h3 className="font-display font-bold text-lg sm:text-xl text-amber-950 leading-tight">
              Copa das 4 Estações
            </h3>
            <p className="text-xs font-extrabold text-amber-900 leading-snug">
              4 pistas seguidas (🌸 → ☀️ → 🍂 → ❄️) • +{PREMIO_CAMPEONATO_MOEDAS} 🪙 e Taça!
            </p>

            <div className="inline-flex items-center gap-1.5 bg-white/80 border border-amber-300 rounded-xl px-2.5 py-1 text-[11px] font-extrabold text-amber-950">
              <Trophy className="w-3.5 h-3.5 text-amber-600" />
              <span>
                Recorde: {melhorCamp > 0 ? `${melhorCamp} pts` : "Sem recorde ainda"}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={ocupado}
          onClick={() => onAbrirCorrida("campeonato")}
          className="mt-3.5 w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-display font-bold text-base py-3 px-4 rounded-2xl border-b-4 border-amber-900 active:border-b-0 active:translate-y-[3px] shadow-md flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60"
        >
          <Play className="w-5 h-5 fill-white" />
          <span>Disputar Copa das 4 Estações</span>
          <Sparkles className="w-4 h-4 text-yellow-200" />
        </button>
      </div>

      {/* 2. KART RACE CARD (Corrida de Kart + Oficina) */}
      <div className="rounded-3xl border-2 border-white bg-white/95 backdrop-blur-md shadow-[0_8px_24px_rgba(15,23,42,0.08)] p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center gap-3.5">
          {/* Custom SVG Kart Illustration */}
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-rose-100 to-orange-100 border-2 border-rose-200 shadow-inner flex items-center justify-center p-1.5 shrink-0">
            <KartIlustracaoSvg />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-800 border border-rose-200 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
              🏁 Pista de {estacaoInfo.nome}
            </span>
            <h3 className="font-display font-bold text-lg sm:text-xl text-slate-800 leading-tight">
              Corrida de Kart
            </h3>
            <p className="text-xs font-bold text-slate-600 leading-snug">
              Desvie dos rivais, pegue turbo e colete moedas na pista!
            </p>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-xl px-2.5 py-1 text-[11px] font-extrabold">
                🏆 {melhorKart > 0 ? `${melhorKart} pts` : "0 pts"}
              </span>
              {melhorDistancia > 0 && (
                <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 rounded-xl px-2.5 py-1 text-[11px] font-extrabold">
                  📏 {melhorDistancia}m
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={ocupado}
            onClick={() => onAbrirCorrida("livre")}
            className="bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-display font-bold text-sm sm:text-base py-3 px-3 rounded-2xl border-b-4 border-rose-700 active:border-b-0 active:translate-y-[3px] shadow-md flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-60"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Correr</span>
          </button>

          <button
            type="button"
            disabled={ocupado}
            onClick={() => onAbrirCorrida("oficina")}
            className="bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white font-display font-bold text-sm sm:text-base py-3 px-3 rounded-2xl border-b-4 border-indigo-700 active:border-b-0 active:translate-y-[3px] shadow-md flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-60"
          >
            <Wrench className="w-4 h-4" />
            <span>Oficina de Kart</span>
          </button>
        </div>
      </div>

      {/* 3. SKY-BLUE CARD: Voo das Estações (River Raid) */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-sky-300 bg-gradient-to-br from-sky-400 via-cyan-400 to-blue-500 shadow-[0_10px_28px_rgba(14,165,233,0.28)] p-4 sm:p-5 text-white">
        <div className="flex items-center gap-3.5">
          {/* Custom SVG Airplane Illustration */}
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/90 border-2 border-sky-200 shadow-inner flex items-center justify-center p-1.5 shrink-0">
            <AviaoRiverRaidSvg />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <span className="inline-flex items-center gap-1 bg-sky-950/70 text-sky-100 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
              🌊 Rio de {estacaoInfo.nome}
            </span>
            <h3 className="font-display font-bold text-lg sm:text-xl text-white drop-shadow-xs leading-tight">
              Voo das Estações
            </h3>
            <p className="text-xs font-bold text-sky-50 leading-snug">
              Pilote o aviãozinho pelo rio, abasteça e desvie dos obstáculos!
            </p>

            <div className="inline-flex items-center gap-1.5 bg-white/95 text-sky-950 rounded-xl px-2.5 py-1 text-[11px] font-extrabold shadow-xs">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span>
                Recorde: {recordeRiverRaid > 0 ? `${recordeRiverRaid} pts` : "0 pts"}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={ocupado}
          onClick={onAbrirVoo}
          className="mt-3.5 w-full bg-white hover:bg-sky-50 text-sky-900 font-display font-bold text-base py-3 px-4 rounded-2xl border-b-4 border-sky-700 active:border-b-0 active:translate-y-[3px] shadow-md flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60"
        >
          <Play className="w-5 h-5 fill-sky-700 text-sky-700" />
          <span>Decolar Agora!</span>
        </button>
      </div>
    </section>
  );
}

function KartIlustracaoSvg() {
  return (
    <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
      {/* Checkered flag */}
      <line x1="20" y1="16" x2="20" y2="54" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="21" y="16" width="24" height="16" rx="2" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
      <rect x="21" y="16" width="6" height="5" fill="#1E293B" />
      <rect x="33" y="16" width="6" height="5" fill="#1E293B" />
      <rect x="27" y="21" width="6" height="5" fill="#1E293B" />
      <rect x="39" y="21" width="6" height="5" fill="#1E293B" />
      <rect x="21" y="26" width="6" height="6" fill="#1E293B" />
      <rect x="33" y="26" width="6" height="6" fill="#1E293B" />

      {/* Speed lines */}
      <line x1="10" y1="62" x2="24" y2="62" stroke="#FB923C" strokeWidth="3" strokeLinecap="round" />
      <line x1="14" y1="70" x2="26" y2="70" stroke="#F43F5E" strokeWidth="3" strokeLinecap="round" />

      {/* Kart body */}
      <path
        d="M28 60 Q32 48 48 48 L66 48 Q78 48 82 58 L82 68 L26 68 Z"
        fill="#F43F5E"
        stroke="#9F1239"
        strokeWidth="2.5"
      />
      <rect x="44" y="42" width="16" height="10" rx="5" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
      {/* Driver helmet */}
      <circle cx="52" cy="39" r="9" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
      <rect x="52" y="35" width="8" height="6" rx="3" fill="#0F172A" />

      {/* Racing stripe */}
      <rect x="36" y="54" width="38" height="5" rx="2.5" fill="#FEF08A" />

      {/* Wheels */}
      <circle cx="36" cy="70" r="10" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
      <circle cx="36" cy="70" r="4.5" fill="#CBD5E1" />
      <circle cx="72" cy="70" r="10" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
      <circle cx="72" cy="70" r="4.5" fill="#CBD5E1" />
    </svg>
  );
}

function CopaCampeonatoSvg() {
  return (
    <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
      {/* Sparkles */}
      <path d="M18 24 L20 18 L22 24 L28 26 L22 28 L20 34 L18 28 L12 26 Z" fill="#F59E0B" />
      <path d="M76 20 L77.5 16 L79 20 L83 21.5 L79 23 L77.5 27 L76 23 L72 21.5 Z" fill="#EA580C" />

      {/* Trophy Handles */}
      <path d="M28 28 C16 28 16 48 30 48" fill="none" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
      <path d="M68 28 C80 28 80 48 66 48" fill="none" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />

      {/* Trophy Cup */}
      <path
        d="M28 22 H68 L63 50 C61 60 55 64 48 64 C41 64 35 60 33 50 Z"
        fill="#FACC15"
        stroke="#B45309"
        strokeWidth="2.5"
      />
      <path d="M35 28 H43 L40 52 H36 Z" fill="#FEF9C3" opacity="0.7" />

      {/* 4 Seasons Dots on Cup */}
      <circle cx="40" cy="36" r="3" fill="#EC4899" />
      <circle cx="48" cy="36" r="3" fill="#F97316" />
      <circle cx="56" cy="36" r="3" fill="#0EA5E9" />
      <circle cx="48" cy="45" r="3" fill="#22C55E" />

      {/* Stem & Base */}
      <rect x="43" y="64" width="10" height="10" fill="#D97706" />
      <rect x="30" y="74" width="36" height="9" rx="4" fill="#92400E" stroke="#78350F" strokeWidth="2" />
      <rect x="36" y="76" width="24" height="3" rx="1.5" fill="#FDE68A" />
    </svg>
  );
}

function AviaoRiverRaidSvg() {
  return (
    <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
      {/* River water background */}
      <rect x="8" y="8" width="80" height="80" rx="16" fill="#E0F2FE" />
      <path d="M12 68 Q28 62 44 68 T76 68" fill="none" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
      <path d="M16 78 Q34 72 52 78 T82 78" fill="none" stroke="#0EA5E9" strokeWidth="4" strokeLinecap="round" />

      {/* Jet trail */}
      <rect x="45" y="60" width="6" height="14" rx="3" fill="#FB923C" />
      <rect x="46.5" y="62" width="3" height="8" rx="1.5" fill="#FEF08A" />

      {/* Airplane Wings */}
      <path
        d="M48 30 L80 48 L76 55 L48 45 L20 55 L16 48 Z"
        fill="#0284C7"
        stroke="#0369A1"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Tail fins */}
      <path
        d="M48 50 L62 60 L58 64 L48 58 L38 64 L34 60 Z"
        fill="#38BDF8"
        stroke="#0369A1"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Fuselage */}
      <path
        d="M48 16 C53 24 54 42 52 60 H44 C42 42 43 24 48 16 Z"
        fill="#FFFFFF"
        stroke="#0369A1"
        strokeWidth="2.5"
      />
      {/* Cockpit */}
      <ellipse cx="48" cy="31" rx="3.5" ry="7" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.5" />
    </svg>
  );
}
