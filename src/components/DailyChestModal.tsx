"use client";

import React, { useState } from "react";
import { CheckCircle2, Crown, Flame, Gift, Sparkles, X } from "lucide-react";
import {
  BAU_DIARIO_PREMIOS,
  getDataBrasilHoje,
  getDataBrasilOntem,
  type CodigoConquistaSecreta,
  type ItemInventario,
  type PerfilJogador,
  type ProgressoMissoesMapa,
  type RecordeCorrida,
  type StatusPet,
} from "@/lib/game";
import { tocarSomBauTesouro, tocarSomSubirNivel } from "@/lib/sound";

export interface DailyChestClaimPayload {
  perfil: PerfilJogador;
  status: StatusPet;
  missoes: ProgressoMissoesMapa;
  inventario: ItemInventario[];
  recordeCorrida?: RecordeCorrida;
  diaTrilha: number;
  moedasGanhas: number;
  xpGanho: number;
  alegriaMax: boolean;
  diasSeguidos: number;
  subiuNivel: boolean;
  novasConquistas: CodigoConquistaSecreta[];
  reacao: string;
}

interface DailyChestModalProps {
  perfil: PerfilJogador;
  onResgatado: (payload: DailyChestClaimPayload) => void;
  onFechar: () => void;
}

const CONFETES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${8 + ((i * 19) % 84)}%`,
  delay: `${(i % 6) * 0.08}s`,
  color: ["#FACC15", "#F43F5E", "#38BDF8", "#34D399", "#A855F7"][i % 5],
}));

export function DailyChestModal({
  perfil,
  onResgatado,
  onFechar,
}: DailyChestModalProps) {
  const hoje = getDataBrasilHoje();
  const ontem = getDataBrasilOntem();
  const jaAbriuHoje = perfil.ultimo_bau_data === hoje;

  // Compute current streak & trail day
  const streakAtivo =
    perfil.ultimo_bau_data === hoje || perfil.ultimo_bau_data === ontem;
  const diasSeguidosAtual = streakAtivo ? perfil.dias_seguidos : 0;

  // Which day on the 1..7 trail is next (or was just claimed today)
  const diaAtualNaTrilha = jaAbriuHoje
    ? ((Math.max(1, diasSeguidosAtual) - 1) % 7) + 1
    : ((diasSeguidosAtual) % 7) + 1;

  const [abrindo, setAbrindo] = useState(false);
  const [recemAberto, setRecemAberto] = useState<{
    moedas: number;
    xp: number;
    alegriaMax: boolean;
    diaTrilha: number;
  } | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function handleAbrirBau() {
    if (abrindo || jaAbriuHoje || recemAberto) return;
    setAbrindo(true);
    setErro(null);

    try {
      const resp = await fetch("/api/pet/chest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: perfil.id }),
      });
      const data = await resp.json();

      if (!resp.ok) {
        setErro(data.error || "Não foi possível abrir o baú agora.");
        setAbrindo(false);
        return;
      }

      tocarSomBauTesouro();
      if (data.subiuNivel) {
        setTimeout(() => tocarSomSubirNivel(), 550);
      }

      setRecemAberto({
        moedas: data.moedasGanhas ?? 0,
        xp: data.xpGanho ?? 0,
        alegriaMax: Boolean(data.alegriaMax),
        diaTrilha: data.diaTrilha ?? diaAtualNaTrilha,
      });

      onResgatado({
        perfil: data.perfil,
        status: data.status,
        missoes: data.missoes,
        inventario: data.inventario,
        recordeCorrida: data.recordeCorrida,
        diaTrilha: data.diaTrilha,
        moedasGanhas: data.moedasGanhas,
        xpGanho: data.xpGanho,
        alegriaMax: Boolean(data.alegriaMax),
        diasSeguidos: data.diasSeguidos,
        subiuNivel: Boolean(data.subiuNivel),
        novasConquistas: Array.isArray(data.novasConquistas)
          ? data.novasConquistas
          : [],
        reacao: data.reacao,
      });
    } catch {
      setErro("Ops! Sem conexão agora. Tente novamente.");
    } finally {
      setAbrindo(false);
    }
  }

  const bauAbertoVisual = jaAbriuHoje || recemAberto !== null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-bau-diario"
      onClick={onFechar}
    >
      <div
        className="relative w-full max-w-lg bg-gradient-to-b from-amber-50 via-white to-orange-50 rounded-[2rem] border-4 border-amber-300 shadow-2xl p-4 sm:p-6 space-y-4 max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Confetti burst when newly opened */}
        {recemAberto && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]">
            {CONFETES.map((c) => (
              <span
                key={c.id}
                className="absolute top-6 w-2.5 h-3.5 rounded-xs animate-bounce"
                style={{
                  left: c.left,
                  backgroundColor: c.color,
                  animationDelay: c.delay,
                  animationDuration: "0.9s",
                }}
              />
            ))}
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between gap-2 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold mb-1">
              <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-400" />
              <span>
                {diasSeguidosAtual}{" "}
                {diasSeguidosAtual === 1 ? "dia seguido" : "dias seguidos"}
              </span>
            </div>
            <h2
              id="titulo-bau-diario"
              className="font-display text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2"
            >
              <Gift className="w-6 h-6 text-amber-500" />
              <span>Baú de Presente Diário</span>
            </h2>
            <p className="text-xs font-bold text-slate-500">
              Entre todo dia para ganhar prêmios cada vez maiores!
            </p>
          </div>

          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar Baú Diário"
            className="w-9 h-9 rounded-full bg-white hover:bg-slate-100 border-2 border-slate-200 text-slate-600 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Animated Treasure Chest Stage */}
        <div className="relative z-10 rounded-3xl bg-gradient-to-b from-sky-100 via-amber-50 to-amber-100 border-2 border-amber-200 p-4 flex flex-col items-center text-center gap-2.5">
          <div
            className={`w-28 h-24 sm:w-32 sm:h-28 flex items-center justify-center ${
              !bauAbertoVisual ? "animate-bounce" : ""
            }`}
          >
            <BauTesouroSvg aberto={bauAbertoVisual} brilhando={!bauAbertoVisual} />
          </div>

          {recemAberto ? (
            <div className="space-y-1">
              <p className="font-display text-lg sm:text-xl font-bold text-amber-900 flex items-center justify-center gap-1.5">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <span>Presente do Dia {recemAberto.diaTrilha} Aberto!</span>
              </p>
              <div className="inline-flex flex-wrap items-center justify-center gap-2 bg-white border-2 border-amber-300 rounded-2xl px-4 py-1.5 shadow-xs">
                <span className="font-display font-bold text-base text-amber-700">
                  +{recemAberto.moedas} 🪙 Moedas
                </span>
                {recemAberto.xp > 0 && (
                  <span className="font-display font-bold text-base text-purple-700">
                    +{recemAberto.xp} ⭐ XP
                  </span>
                )}
                {recemAberto.alegriaMax && (
                  <span className="font-display font-bold text-base text-rose-600">
                    ❤️ Alegria 100%!
                  </span>
                )}
              </div>
            </div>
          ) : jaAbriuHoje ? (
            <div className="space-y-1">
              <p className="font-display text-base font-bold text-emerald-700 flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-5 h-5" />
                <span>Você já abriu o baú de hoje!</span>
              </p>
              <p className="text-xs font-bold text-slate-600">
                Volte amanhã depois da meia-noite para continuar a trilha!
              </p>
            </div>
          ) : (
            <button
              type="button"
              disabled={abrindo}
              onClick={handleAbrirBau}
              className="w-full max-w-xs bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-amber-950 font-display font-bold text-lg py-3 px-6 rounded-2xl border-b-4 border-amber-600 active:border-b-0 active:translate-y-0.5 shadow-lg transition cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              <span>{abrindo ? "Abrindo..." : `Abrir Baú (Dia ${diaAtualNaTrilha})`}</span>
            </button>
          )}

          {erro && (
            <p className="text-xs font-extrabold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5">
              {erro}
            </p>
          )}
        </div>

        {/* 7-Day Reward Trail */}
        <div className="relative z-10 space-y-2">
          <p className="font-display font-bold text-sm text-slate-700 flex items-center gap-1.5">
            <Crown className="w-4 h-4 text-amber-500" />
            <span>Trilha de 7 Dias de Prêmios</span>
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {BAU_DIARIO_PREMIOS.map((item) => {
              const isDia7 = item.dia === 7;
              const jaPassou = jaAbriuHoje
                ? item.dia <= diaAtualNaTrilha
                : item.dia < diaAtualNaTrilha;
              const ehHoje = !jaAbriuHoje && item.dia === diaAtualNaTrilha;

              return (
                <div
                  key={item.dia}
                  className={`rounded-2xl border-2 p-2.5 text-center transition ${
                    isDia7 ? "col-span-2 sm:col-span-2" : ""
                  } ${
                    ehHoje
                      ? "bg-gradient-to-br from-amber-200 to-yellow-100 border-amber-500 shadow-md ring-2 ring-amber-300"
                      : jaPassou
                      ? "bg-emerald-50 border-emerald-300"
                      : isDia7
                      ? "bg-gradient-to-br from-amber-50 to-orange-100 border-amber-300"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-display font-bold text-xs text-slate-800">
                      {isDia7 ? "👑 Dia 7" : `Dia ${item.dia}`}
                    </span>
                    {jaPassou ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : ehHoje ? (
                      <span className="text-[10px] font-extrabold bg-amber-500 text-white px-1.5 py-0.2 rounded-full">
                        HOJE
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[11px] font-extrabold text-amber-800 leading-tight">
                    {item.descricao}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function BauTesouroSvg({
  aberto = false,
  brilhando = false,
  className = "w-full h-full",
}: {
  aberto?: boolean;
  brilhando?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 104"
      className={`${className} ${
        brilhando ? "drop-shadow-[0_4px_12px_rgba(245,158,11,0.55)]" : "drop-shadow-sm"
      }`}
      role="img"
      aria-label="Baú de Tesouro"
    >
      {/* Sparkles when glowing */}
      {brilhando && (
        <g fill="#FDE047">
          <path d="M16 20 L18 26 L24 28 L18 30 L16 36 L14 30 L8 28 L14 26 Z" />
          <path d="M104 16 L106 21 L111 23 L106 25 L104 30 L102 25 L97 23 L102 21 Z" />
          <circle cx="96" cy="52" r="2.5" fill="#FEF08A" />
        </g>
      )}

      {/* Shadow */}
      <ellipse cx="60" cy="94" rx="44" ry="7" fill="rgba(15,23,42,0.18)" />

      {/* Chest Base */}
      <rect
        x="20"
        y="48"
        width="80"
        height="42"
        rx="8"
        fill="#B45309"
        stroke="#78350F"
        strokeWidth="3"
      />
      {/* Wood planks */}
      <line x1="22" y1="63" x2="98" y2="63" stroke="#92400E" strokeWidth="2" />
      <line x1="22" y1="76" x2="98" y2="76" stroke="#92400E" strokeWidth="2" />

      {/* Gold vertical straps */}
      <rect x="30" y="48" width="9" height="42" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
      <rect x="81" y="48" width="9" height="42" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />

      {aberto ? (
        <>
          {/* Glowing gold coins inside */}
          <ellipse cx="60" cy="48" rx="34" ry="11" fill="#FEF08A" />
          <circle cx="44" cy="45" r="7" fill="#FACC15" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="60" cy="42" r="8" fill="#FDE047" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="75" cy="45" r="7" fill="#FACC15" stroke="#D97706" strokeWidth="1.5" />
          {/* Open Lid */}
          <path
            d="M18 46 C18 22 36 12 60 12 C84 12 102 22 102 46 Z"
            fill="#92400E"
            stroke="#78350F"
            strokeWidth="3"
            transform="translate(0, -14) rotate(-14 24 46)"
          />
        </>
      ) : (
        <>
          {/* Closed Lid */}
          <path
            d="M18 50 C18 26 36 18 60 18 C84 18 102 26 102 50 Z"
            fill="#D97706"
            stroke="#78350F"
            strokeWidth="3"
          />
          <rect x="30" y="24" width="9" height="25" rx="2" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <rect x="81" y="24" width="9" height="25" rx="2" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          {/* Gold Rim */}
          <rect
            x="17"
            y="45"
            width="86"
            height="8"
            rx="4"
            fill="#FDE047"
            stroke="#B45309"
            strokeWidth="2"
          />
        </>
      )}

      {/* Center Lock */}
      <rect
        x="52"
        y="46"
        width="16"
        height="18"
        rx="4"
        fill="#FACC15"
        stroke="#92400E"
        strokeWidth="2"
      />
      <circle cx="60" cy="54" r="3" fill="#78350F" />
    </svg>
  );
}
