"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Utensils,
  Gamepad2,
  Moon,
  Droplets,
  Coins,
  Star,
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  Heart,
  Zap,
  Cookie,
  ShowerHead,
} from "lucide-react";
import {
  ESTACOES_CONFIG,
  PET_CATALOG,
  xpParaProximoNivel,
  type AcaoPet,
  type Estacao,
  type PetGameState,
} from "@/lib/game";
import { PetSvg, type PetAnimacao } from "./PetSvg";

interface GameDashboardProps {
  estadoInicial: PetGameState;
  onTrocarBichinho: () => void;
}

const ESTACOES_LISTA: Estacao[] = ["primavera", "verao", "outono", "inverno"];

export function GameDashboard({
  estadoInicial,
  onTrocarBichinho,
}: GameDashboardProps) {
  const [estado, setEstado] = useState<PetGameState>(estadoInicial);
  const [animacao, setAnimacao] = useState<PetAnimacao>("idle");
  const [reacao, setReacao] = useState<string>(
    `Oi, ${estadoInicial.perfil.nome_jogador}! Vamos brincar hoje?`
  );
  const [ganhoFlutuante, setGanhoFlutuante] = useState<{
    xp: number;
    moedas: number;
    subiuNivel: boolean;
  } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [confirmarNovo, setConfirmarNovo] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const { perfil, status } = estado;
  const estacaoInfo = ESTACOES_CONFIG[perfil.estacao_atual];
  const xpNecessario = xpParaProximoNivel(perfil.nivel);
  const xpPorcentagem = Math.min(
    100,
    Math.round((perfil.xp / xpNecessario) * 100)
  );

  // Determine idle expression if pet needs care
  const precisaCuidado =
    status.fome < 30 ||
    status.energia < 25 ||
    status.alegria < 30 ||
    status.higiene < 30;
  const animacaoAtual: PetAnimacao =
    animacao === "idle" && precisaCuidado ? "precisando" : animacao;

  function agendarRetornoIdle(duracaoMs = 3000) {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setAnimacao("idle");
      setGanhoFlutuante(null);
    }, duracaoMs);
  }

  async function executarAcao(acao: AcaoPet) {
    if (ocupado) return;
    setOcupado(true);

    // Trigger immediate joyful animation feedback
    const mapaAnimacao: Record<AcaoPet, PetAnimacao> = {
      alimentar: "comendo",
      brincar: "feliz",
      dormir: "dormindo",
      banho: "banho",
    };
    setAnimacao(mapaAnimacao[acao]);

    try {
      const resp = await fetch("/api/pet/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: perfil.id, acao }),
      });

      const data = await resp.json();
      if (resp.ok && data.perfil && data.status) {
        setEstado({ perfil: data.perfil, status: data.status });
        setReacao(data.reacao);
        setGanhoFlutuante({
          xp: data.xpGanho ?? 0,
          moedas: data.moedasGanhas ?? 0,
          subiuNivel: Boolean(data.subiuNivel),
        });
        agendarRetornoIdle(acao === "dormir" ? 3600 : 3000);
      } else {
        setReacao(data.error || "Ops! Tente novamente.");
        setAnimacao("idle");
      }
    } catch {
      setReacao("Ops! Sem conexão agora, tente de novo.");
      setAnimacao("idle");
    } finally {
      setOcupado(false);
    }
  }

  async function mudarEstacao(novaEstacao: Estacao) {
    if (ocupado || novaEstacao === perfil.estacao_atual) return;
    setOcupado(true);
    try {
      const resp = await fetch("/api/pet/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: perfil.id, estacao: novaEstacao }),
      });
      const data = await resp.json();
      if (resp.ok && data.perfil) {
        setEstado({ perfil: data.perfil, status: data.status });
        setReacao(data.reacao);
        setAnimacao("feliz");
        agendarRetornoIdle(2200);
      }
    } finally {
      setOcupado(false);
    }
  }

  async function copiarCodigo() {
    try {
      await navigator.clipboard.writeText(perfil.id);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  const particulaEstacao =
    perfil.estacao_atual === "primavera"
      ? "🌸"
      : perfil.estacao_atual === "verao"
      ? "☀️"
      : perfil.estacao_atual === "outono"
      ? "🍂"
      : "❄️";

  return (
    <main
      className={`min-h-screen w-full bg-gradient-to-br ${estacaoInfo.gradienteFundo} px-3 py-4 sm:px-6 sm:py-6 flex flex-col items-center justify-between transition-colors duration-700`}
    >
      <div className="w-full max-w-2xl space-y-4">
        {/* TOP HEADER: Pet Name, Level, XP Bar & Coins */}
        <header className="bg-white/90 backdrop-blur-md rounded-3xl border-4 border-white shadow-[0_10px_30px_rgba(15,23,42,0.08)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-400 text-white font-display font-bold text-xl flex items-center justify-center shadow-md border-2 border-white">
                {perfil.nivel}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display text-2xl font-bold text-slate-800 leading-none">
                    {perfil.nome_pet}
                  </h1>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${estacaoInfo.corBadge}`}
                  >
                    {estacaoInfo.emoji} {PET_CATALOG[perfil.tipo_pet].nome}
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-500 mt-1">
                  Nível {perfil.nivel} • Cuidador: {perfil.nome_jogador}
                </p>
              </div>
            </div>

            {/* Coins Pill */}
            <div className="flex items-center gap-2 bg-amber-100 border-2 border-amber-300 rounded-2xl px-3.5 py-2 shadow-sm">
              <Coins className="w-5 h-5 text-amber-500 fill-amber-300" />
              <span className="font-display text-lg font-bold text-amber-900">
                {perfil.moedas}
              </span>
              <span className="text-xs font-bold text-amber-700 hidden sm:inline">
                moedas
              </span>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="mt-3">
            <div className="flex justify-between items-center text-xs font-bold text-slate-600 mb-1">
              <span className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-purple-500 fill-purple-400" />
                Experiência (XP)
              </span>
              <span>
                {perfil.xp} / {xpNecessario} XP
              </span>
            </div>
            <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200 p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 transition-all duration-500"
                style={{ width: `${Math.max(4, xpPorcentagem)}%` }}
              />
            </div>
          </div>

          {/* Season Switcher */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-500">
              Estação do mundo:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ESTACOES_LISTA.map((est) => {
                const info = ESTACOES_CONFIG[est];
                const ativa = perfil.estacao_atual === est;
                return (
                  <button
                    key={est}
                    type="button"
                    disabled={ocupado}
                    onClick={() => mudarEstacao(est)}
                    className={`text-xs font-bold px-2.5 py-1 rounded-full border transition cursor-pointer ${
                      ativa
                        ? "bg-slate-800 text-white border-slate-800 shadow-sm"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {info.emoji} {info.nome}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* CENTER STAGE: Animated Pet Habitat */}
        <section
          className={`relative overflow-hidden rounded-[2rem] border-4 border-white shadow-[0_16px_40px_rgba(15,23,42,0.1)] bg-gradient-to-b ${estacaoInfo.gradientePalco} px-4 pt-6 pb-8 flex flex-col items-center justify-center min-h-[300px] sm:min-h-[330px]`}
        >
          {/* Decorative seasonal floating elements */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <span
              className="absolute left-[12%] top-2 text-2xl animate-season-float"
              style={{ animationDelay: "0s" }}
            >
              {particulaEstacao}
            </span>
            <span
              className="absolute left-[48%] top-0 text-xl animate-season-float"
              style={{ animationDelay: "1.8s" }}
            >
              {particulaEstacao}
            </span>
            <span
              className="absolute right-[14%] top-3 text-2xl animate-season-float"
              style={{ animationDelay: "3.4s" }}
            >
              {particulaEstacao}
            </span>
          </div>

          {/* Ground Meadow Curve */}
          <div
            className={`pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 w-[130%] h-28 rounded-[100%] bg-gradient-to-b ${estacaoInfo.corChao} opacity-85 border-t-4 border-white/50`}
          />

          {/* Speech Bubble & Reward Toast */}
          <div className="relative z-10 mb-2 max-w-md w-full flex flex-col items-center">
            {ganhoFlutuante && (ganhoFlutuante.xp > 0 || ganhoFlutuante.moedas > 0) && (
              <div className="mb-2 inline-flex items-center gap-2 bg-amber-400 text-amber-950 font-display font-bold text-sm px-3.5 py-1 rounded-full shadow-md animate-bounce">
                <Sparkles className="w-4 h-4" />
                <span>+{ganhoFlutuante.xp} XP</span>
                <span>+{ganhoFlutuante.moedas} 🪙</span>
              </div>
            )}

            <div className="bg-white/95 backdrop-blur-sm border-2 border-sky-200 rounded-2xl px-4 py-2.5 shadow-md text-center">
              <p className="text-sm sm:text-base font-bold text-slate-700 leading-snug">
                {reacao}
              </p>
            </div>
          </div>

          {/* Animated SVG Pet */}
          <div className="relative z-10 mt-1">
            <PetSvg
              tipo={perfil.tipo_pet}
              animacao={animacaoAtual}
              className="w-48 h-48 sm:w-56 sm:h-56"
            />
          </div>
        </section>

        {/* 4 COLORED STATUS BARS */}
        <section className="bg-white/90 backdrop-blur-md rounded-3xl border-4 border-white shadow-[0_10px_28px_rgba(15,23,42,0.08)] p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <StatusBar
              titulo="Fome"
              valor={status.fome}
              corBarra="from-orange-400 to-amber-500"
              corFundo="bg-orange-100"
              corTexto="text-orange-700"
              icone={<Cookie className="w-4 h-4 text-orange-500" />}
            />
            <StatusBar
              titulo="Energia"
              valor={status.energia}
              corBarra="from-yellow-400 to-amber-400"
              corFundo="bg-yellow-100"
              corTexto="text-amber-700"
              icone={<Zap className="w-4 h-4 text-amber-500 fill-amber-400" />}
            />
            <StatusBar
              titulo="Alegria"
              valor={status.alegria}
              corBarra="from-pink-400 to-rose-500"
              corFundo="bg-pink-100"
              corTexto="text-pink-700"
              icone={<Heart className="w-4 h-4 text-pink-500 fill-pink-400" />}
            />
            <StatusBar
              titulo="Higiene"
              valor={status.higiene}
              corBarra="from-cyan-400 to-sky-500"
              corFundo="bg-cyan-100"
              corTexto="text-cyan-700"
              icone={<ShowerHead className="w-4 h-4 text-cyan-600" />}
            />
          </div>
        </section>

        {/* 4 BIG ACTION BUTTONS */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <ActionButton
            titulo="Alimentar"
            subtitulo="+Fome • +15 XP"
            cor="bg-orange-400 hover:bg-orange-500 border-orange-600"
            icone={<Utensils className="w-7 h-7 sm:w-8 sm:h-8" />}
            disabled={ocupado}
            onClick={() => executarAcao("alimentar")}
          />
          <ActionButton
            titulo="Brincar"
            subtitulo="+Alegria • +25 XP"
            cor="bg-pink-500 hover:bg-pink-600 border-pink-700"
            icone={<Gamepad2 className="w-7 h-7 sm:w-8 sm:h-8" />}
            disabled={ocupado}
            onClick={() => executarAcao("brincar")}
          />
          <ActionButton
            titulo="Dormir"
            subtitulo="+Energia • +12 XP"
            cor="bg-indigo-500 hover:bg-indigo-600 border-indigo-700"
            icone={<Moon className="w-7 h-7 sm:w-8 sm:h-8" />}
            disabled={ocupado}
            onClick={() => executarAcao("dormir")}
          />
          <ActionButton
            titulo="Banho"
            subtitulo="+Higiene • +15 XP"
            cor="bg-cyan-500 hover:bg-cyan-600 border-cyan-700"
            icone={<Droplets className="w-7 h-7 sm:w-8 sm:h-8" />}
            disabled={ocupado}
            onClick={() => executarAcao("banho")}
          />
        </section>
      </div>

      {/* Subtle Footer with Save Code & New Pet Option */}
      <footer className="w-full max-w-2xl mt-5 flex flex-wrap items-center justify-between gap-2 px-2 text-xs text-slate-600">
        <button
          type="button"
          onClick={copiarCodigo}
          className="inline-flex items-center gap-1.5 bg-white/75 hover:bg-white px-3 py-1.5 rounded-full font-bold shadow-sm border border-white transition cursor-pointer"
        >
          {copiado ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-700">Código copiado!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-sky-600" />
              <span>Copiar código do {perfil.nome_pet}</span>
            </>
          )}
        </button>

        {!confirmarNovo ? (
          <button
            type="button"
            onClick={() => setConfirmarNovo(true)}
            className="inline-flex items-center gap-1.5 bg-white/75 hover:bg-white px-3 py-1.5 rounded-full font-bold shadow-sm border border-white transition cursor-pointer text-slate-500 hover:text-rose-600"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Adotar outro bichinho</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full shadow-sm border border-rose-200">
            <span className="font-bold text-rose-700">Tem certeza?</span>
            <button
              type="button"
              onClick={onTrocarBichinho}
              className="font-bold text-white bg-rose-500 hover:bg-rose-600 px-2.5 py-0.5 rounded-full cursor-pointer"
            >
              Sim
            </button>
            <button
              type="button"
              onClick={() => setConfirmarNovo(false)}
              className="font-bold text-slate-600 hover:text-slate-800 px-2 py-0.5 cursor-pointer"
            >
              Não
            </button>
          </div>
        )}
      </footer>
    </main>
  );
}

function StatusBar({
  titulo,
  valor,
  corBarra,
  corFundo,
  corTexto,
  icone,
}: {
  titulo: string;
  valor: number;
  corBarra: string;
  corFundo: string;
  corTexto: string;
  icone: React.ReactNode;
}) {
  const baixo = valor < 30;
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className={`flex items-center gap-1.5 font-display font-bold text-sm ${corTexto}`}>
          {icone}
          {titulo}
          {baixo && (
            <span className="text-[11px] bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full font-sans font-extrabold animate-pulse">
              Precisa!
            </span>
          )}
        </span>
        <span className="font-display font-bold text-sm text-slate-700">
          {valor}%
        </span>
      </div>
      <div
        className={`w-full h-4 rounded-full ${corFundo} p-0.5 overflow-hidden border border-white shadow-inner`}
      >
        <div
          className={`h-full rounded-full bg-gradient-to-r ${corBarra} transition-all duration-500`}
          style={{ width: `${Math.max(4, valor)}%` }}
        />
      </div>
    </div>
  );
}

function ActionButton({
  titulo,
  subtitulo,
  cor,
  icone,
  disabled,
  onClick,
}: {
  titulo: string;
  subtitulo: string;
  cor: string;
  icone: React.ReactNode;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`${cor} text-white rounded-3xl p-4 border-b-[6px] active:border-b-0 active:translate-y-1.5 shadow-lg transition-all duration-150 flex flex-col items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60`}
    >
      <div className="bg-white/20 p-2.5 rounded-2xl">{icone}</div>
      <span className="font-display text-lg sm:text-xl font-bold leading-tight">
        {titulo}
      </span>
      <span className="text-[11px] font-extrabold text-white/90 tracking-wide">
        {subtitulo}
      </span>
    </button>
  );
}
