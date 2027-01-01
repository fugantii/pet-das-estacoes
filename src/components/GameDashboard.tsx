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
  Flower2,
  Sun,
  Leaf,
  Snowflake,
  Trophy,
  Target,
  RefreshCw,
  CheckCircle2,
  Play,
  ShoppingBag,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  BONUS_MESTRE_ESTACAO,
  COMIDAS_CATALOG,
  ESTACOES_CONFIG,
  ESTACOES_LISTA,
  getAcessoriosEquipados,
  getMissoesDaEstacao,
  PET_CATALOG,
  xpParaProximoNivel,
  type AcaoPet,
  type CodigoAcessorio,
  type CodigoComida,
  type Estacao,
  type MissaoDefinicao,
  type PetGameState,
} from "@/lib/game";
import {
  definirSomAtivo,
  lerPreferenciaSom,
  tocarSomAlimentar,
  tocarSomBanho,
  tocarSomBrincar,
  tocarSomDormir,
  tocarSomEquipar,
  tocarSomMoeda,
  tocarSomSubirNivel,
} from "@/lib/sound";
import { PetSvg, type PetAnimacao } from "./PetSvg";
import {
  SeasonalAmbientOverlay,
  SeasonalStageBackdrop,
} from "./SeasonalScene";
import { MissionModal } from "./MissionModal";
import { ShopPanel } from "./ShopPanel";
import { TrophyRoomPanel } from "./TrophyRoomPanel";

interface GameDashboardProps {
  estadoInicial: PetGameState;
  onTrocarBichinho: () => void;
}

const SEASON_ICONS: Record<Estacao, React.ReactNode> = {
  primavera: <Flower2 className="w-4 h-4 sm:w-5 sm:h-5" />,
  verao: <Sun className="w-4 h-4 sm:w-5 sm:h-5" />,
  outono: <Leaf className="w-4 h-4 sm:w-5 sm:h-5" />,
  inverno: <Snowflake className="w-4 h-4 sm:w-5 sm:h-5" />,
};

export function GameDashboard({
  estadoInicial,
  onTrocarBichinho,
}: GameDashboardProps) {
  const [estado, setEstado] = useState<PetGameState>(estadoInicial);
  const [abaAtiva, setAbaAtiva] = useState<
    "cuidar" | "missoes" | "lojinha" | "trofeus"
  >("cuidar");
  const [somAtivo, setSomAtivo] = useState<boolean>(true);
  const [missaoAberta, setMissaoAberta] = useState<MissaoDefinicao | null>(
    null
  );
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
  const [salvandoMissao, setSalvandoMissao] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [confirmarNovo, setConfirmarNovo] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let ativo = true;
    Promise.resolve().then(() => {
      if (ativo) {
        setSomAtivo(lerPreferenciaSom());
      }
    });
    return () => {
      ativo = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const { perfil, status, missoes, inventario = [] } = estado;
  const acessoriosEquipados = getAcessoriosEquipados(inventario);
  const comidasDisponiveis = COMIDAS_CATALOG.map((c) => {
    const item = inventario.find((i) => i.codigo_item === c.codigo);
    return { comida: c, quantidade: item ? item.quantidade : 0 };
  }).filter((entry) => entry.quantidade > 0);
  const estacaoInfo = ESTACOES_CONFIG[perfil.estacao_atual];
  const progressoAtual = missoes[perfil.estacao_atual];
  const missoesDaEstacao = getMissoesDaEstacao(perfil.estacao_atual);
  const concluidasCount = progressoAtual.concluidasNoCiclo.length;
  const todasConcluidas = concluidasCount >= missoesDaEstacao.length;
  const totalTrofeus = ESTACOES_LISTA.reduce(
    (acc, est) => acc + (missoes[est]?.trofeusMestre ?? 0),
    0
  );

  const xpNecessario = xpParaProximoNivel(perfil.nivel);
  const xpPorcentagem = Math.min(
    100,
    Math.round((perfil.xp / xpNecessario) * 100)
  );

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

  function alternarSom() {
    const proximo = !somAtivo;
    setSomAtivo(proximo);
    definirSomAtivo(proximo);
    if (proximo) {
      tocarSomEquipar();
    }
  }

  async function executarAcao(acao: AcaoPet) {
    if (ocupado) return;
    setOcupado(true);

    const mapaAnimacao: Record<AcaoPet, PetAnimacao> = {
      alimentar: "comendo",
      brincar: "feliz",
      dormir: "dormindo",
      banho: "banho",
    };
    setAnimacao(mapaAnimacao[acao]);

    if (acao === "alimentar") tocarSomAlimentar();
    else if (acao === "banho") tocarSomBanho();
    else if (acao === "brincar") tocarSomBrincar();
    else if (acao === "dormir") tocarSomDormir();

    try {
      const resp = await fetch("/api/pet/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: perfil.id, acao }),
      });

      const data = await resp.json();
      if (resp.ok && data.perfil && data.status) {
        setEstado((prev) => ({
          perfil: data.perfil,
          status: data.status,
          missoes: data.missoes ?? prev.missoes,
          inventario: data.inventario ?? prev.inventario,
        }));
        setReacao(data.reacao);
        setGanhoFlutuante({
          xp: data.xpGanho ?? 0,
          moedas: data.moedasGanhas ?? 0,
          subiuNivel: Boolean(data.subiuNivel),
        });
        if (data.subiuNivel) {
          setTimeout(() => tocarSomSubirNivel(), 250);
        }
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
        setEstado((prev) => ({
          perfil: data.perfil,
          status: data.status,
          missoes: data.missoes ?? prev.missoes,
          inventario: data.inventario ?? prev.inventario,
        }));
        setReacao(data.reacao);
        setAnimacao("feliz");
        tocarSomEquipar();
        agendarRetornoIdle(2200);
      }
    } finally {
      setOcupado(false);
    }
  }

  async function aoCompletarMissao(missao: MissaoDefinicao) {
    setSalvandoMissao(true);
    try {
      const resp = await fetch("/api/pet/missions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: perfil.id,
          acao: "concluir",
          codigo_missao: missao.codigo,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.perfil && data.status && data.missoes) {
        setEstado((prev) => ({
          perfil: data.perfil,
          status: data.status,
          missoes: data.missoes,
          inventario: data.inventario ?? prev.inventario,
        }));
        setReacao(data.reacao);
        setAnimacao("feliz");
        setGanhoFlutuante({
          xp: data.xpGanho ?? missao.recompensaXp,
          moedas: data.moedasGanhas ?? missao.recompensaMoedas,
          subiuNivel: Boolean(data.subiuNivel || data.mestreDesbloqueado),
        });
        tocarSomMoeda();
        if (data.subiuNivel || data.mestreDesbloqueado) {
          setTimeout(() => tocarSomSubirNivel(), 280);
        }
        agendarRetornoIdle(3800);
      }
    } catch {
      setReacao("Ops! Não deu para salvar a missão agora.");
    } finally {
      setSalvandoMissao(false);
    }
  }

  async function renovarMissoes() {
    if (ocupado || !todasConcluidas) return;
    setOcupado(true);
    try {
      const resp = await fetch("/api/pet/missions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: perfil.id,
          acao: "renovar",
          estacao: perfil.estacao_atual,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.perfil && data.missoes) {
        setEstado((prev) => ({
          perfil: data.perfil,
          status: data.status,
          missoes: data.missoes,
          inventario: data.inventario ?? prev.inventario,
        }));
        setReacao(data.reacao);
        setAnimacao("feliz");
        tocarSomMoeda();
        setGanhoFlutuante({
          xp: 0,
          moedas: data.moedasGanhas ?? BONUS_MESTRE_ESTACAO.bonusRenovacaoMoedas,
          subiuNivel: false,
        });
        agendarRetornoIdle(3000);
      } else if (data.error) {
        setReacao(data.error);
      }
    } finally {
      setOcupado(false);
    }
  }

  async function comprarItemLoja(codigoItem: string) {
    if (ocupado) return;
    setOcupado(true);
    try {
      const resp = await fetch("/api/pet/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: perfil.id,
          acao: "comprar",
          codigo_item: codigoItem,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.perfil && data.inventario) {
        setEstado((prev) => ({
          perfil: data.perfil,
          status: data.status ?? prev.status,
          missoes: data.missoes ?? prev.missoes,
          inventario: data.inventario,
        }));
        setReacao(data.reacao);
        setAnimacao("feliz");
        tocarSomMoeda();
        agendarRetornoIdle(2600);
      } else if (data.error) {
        setReacao(data.error);
      }
    } catch {
      setReacao("Ops! Não foi possível comprar agora.");
    } finally {
      setOcupado(false);
    }
  }

  async function alternarAcessorio(
    codigo: CodigoAcessorio,
    equipar: boolean
  ) {
    if (ocupado) return;
    setOcupado(true);
    try {
      const resp = await fetch("/api/pet/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: perfil.id,
          acao: "equipar",
          codigo_item: codigo,
          equipado: equipar,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.inventario) {
        setEstado((prev) => ({
          perfil: data.perfil ?? prev.perfil,
          status: data.status ?? prev.status,
          missoes: data.missoes ?? prev.missoes,
          inventario: data.inventario,
        }));
        setReacao(data.reacao);
        setAnimacao(equipar ? "feliz" : "idle");
        tocarSomEquipar();
        if (equipar) agendarRetornoIdle(2200);
      } else if (data.error) {
        setReacao(data.error);
      }
    } finally {
      setOcupado(false);
    }
  }

  async function usarComidaEspecial(codigo: CodigoComida) {
    if (ocupado) return;
    setOcupado(true);
    setAnimacao("comendo");
    tocarSomAlimentar();

    try {
      const resp = await fetch("/api/pet/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: perfil.id,
          acao: "usar_comida",
          codigo_item: codigo,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.perfil && data.status && data.inventario) {
        setEstado((prev) => ({
          perfil: data.perfil,
          status: data.status,
          missoes: data.missoes ?? prev.missoes,
          inventario: data.inventario,
        }));
        setReacao(data.reacao);
        setGanhoFlutuante({
          xp: data.xpGanho ?? 0,
          moedas: data.moedasGanhas ?? 0,
          subiuNivel: Boolean(data.subiuNivel),
        });
        if (data.subiuNivel) {
          setTimeout(() => tocarSomSubirNivel(), 250);
        }
        agendarRetornoIdle(3000);
      } else {
        setReacao(data.error || "Não foi possível usar a comidinha.");
        setAnimacao("idle");
      }
    } catch {
      setReacao("Ops! Sem conexão agora, tente de novo.");
      setAnimacao("idle");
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

  return (
    <main
      className={`relative min-h-screen w-full bg-gradient-to-br ${estacaoInfo.gradienteFundo} px-3 py-4 sm:px-6 sm:py-6 flex flex-col items-center justify-between transition-colors duration-700 overflow-x-hidden`}
    >
      {/* Dynamic Outer Weather Particles */}
      <SeasonalAmbientOverlay estacao={perfil.estacao_atual} />

      <div className="relative z-10 w-full max-w-2xl space-y-4">
        {/* TOP UTILITY ROW WITH SOUND TOGGLE */}
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="inline-flex items-center gap-2 bg-white/85 backdrop-blur-md px-3.5 py-1.5 rounded-full border-2 border-white shadow-sm">
            <span className="text-base">🐾</span>
            <span className="font-display font-bold text-sm text-slate-700">
              Pet das Estações
            </span>
          </div>

          <button
            type="button"
            onClick={alternarSom}
            aria-pressed={somAtivo}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 font-display font-bold text-xs sm:text-sm shadow-sm transition cursor-pointer ${
              somAtivo
                ? "bg-emerald-500 hover:bg-emerald-600 text-white border-white"
                : "bg-white/90 hover:bg-white text-slate-600 border-slate-200"
            }`}
          >
            {somAtivo ? (
              <>
                <Volume2 className="w-4 h-4" />
                <span>Som Ligado</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-rose-500" />
                <span>Som Desligado</span>
              </>
            )}
          </button>
        </div>

        {/* TOP SEASON SELECTOR BAR */}
        <nav
          aria-label="Seletor de Estações do Ano"
          className="bg-white/90 backdrop-blur-md rounded-3xl border-4 border-white shadow-[0_8px_24px_rgba(15,23,42,0.08)] p-2.5"
        >
          <div className="grid grid-cols-4 gap-2">
            {ESTACOES_LISTA.map((est) => {
              const info = ESTACOES_CONFIG[est];
              const ativa = perfil.estacao_atual === est;
              const trofeus = missoes[est]?.trofeusMestre ?? 0;
              return (
                <button
                  key={est}
                  type="button"
                  disabled={ocupado}
                  onClick={() => mudarEstacao(est)}
                  className={`relative rounded-2xl py-2 px-1.5 sm:px-3 border-b-4 font-display font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer disabled:opacity-70 ${
                    ativa
                      ? `bg-gradient-to-r ${info.corAtivo} shadow-md scale-[1.02]`
                      : "bg-slate-50 hover:bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <span className="flex items-center gap-1">
                    {SEASON_ICONS[est]}
                    <span className="hidden sm:inline">{info.emoji}</span>
                  </span>
                  <span>{info.nome}</span>
                  {trofeus > 0 && (
                    <span
                      title={`${info.tituloMestre} (${trofeus}x)`}
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                        ativa
                          ? "bg-white/25 text-white"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      🏆{trofeus}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* PET HEADER: Level, XP, Coins & Quick Missions Button */}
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

            <div className="flex items-center gap-2">
              {totalTrofeus > 0 && (
                <button
                  type="button"
                  onClick={() => setAbaAtiva("trofeus")}
                  className="flex items-center gap-1.5 bg-violet-100 border-2 border-violet-300 rounded-2xl px-3 py-2 shadow-sm cursor-pointer hover:bg-violet-200 transition"
                  title="Abrir Sala de Troféus"
                >
                  <Trophy className="w-4 h-4 text-violet-600" />
                  <span className="font-display text-base font-bold text-violet-900">
                    {totalTrofeus}
                  </span>
                </button>
              )}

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
        </header>

        {/* CENTER STAGE: Dynamic Seasonal SVG Landscape + Animated Pet */}
        <section
          className={`relative overflow-hidden rounded-[2rem] border-4 border-white shadow-[0_16px_40px_rgba(15,23,42,0.12)] bg-gradient-to-b ${estacaoInfo.gradientePalco} px-4 pt-5 pb-6 flex flex-col items-center justify-between min-h-[300px] sm:min-h-[335px]`}
        >
          <SeasonalStageBackdrop estacao={perfil.estacao_atual} />

          {/* Speech Bubble & Reward Toast */}
          <div className="relative z-10 mb-1 max-w-md w-full flex flex-col items-center">
            {ganhoFlutuante &&
              (ganhoFlutuante.xp > 0 || ganhoFlutuante.moedas > 0) && (
                <div className="mb-2 inline-flex items-center gap-2 bg-amber-400 text-amber-950 font-display font-bold text-sm px-3.5 py-1 rounded-full shadow-md animate-bounce">
                  <Sparkles className="w-4 h-4" />
                  {ganhoFlutuante.xp > 0 && (
                    <span>+{ganhoFlutuante.xp} XP</span>
                  )}
                  {ganhoFlutuante.moedas > 0 && (
                    <span>+{ganhoFlutuante.moedas} 🪙</span>
                  )}
                </div>
              )}

            <div className="bg-white/95 backdrop-blur-sm border-2 border-sky-200 rounded-2xl px-4 py-2.5 shadow-md text-center">
              <p className="text-sm sm:text-base font-bold text-slate-700 leading-snug">
                {reacao}
              </p>
            </div>
          </div>

          {/* Animated SVG Pet */}
          <div className="relative z-10 mt-2">
            <PetSvg
              tipo={perfil.tipo_pet}
              animacao={animacaoAtual}
              acessoriosEquipados={acessoriosEquipados}
              className="w-48 h-48 sm:w-56 sm:h-56"
            />
          </div>
        </section>

        {/* NAVIGATION TABS: Cuidar, Missões, Lojinha, Troféus */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => setAbaAtiva("cuidar")}
            className={`rounded-2xl py-2.5 px-3 font-display font-bold text-sm sm:text-base border-b-4 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              abaAtiva === "cuidar"
                ? "bg-sky-500 text-white border-sky-700 shadow-md"
                : "bg-white/85 text-slate-600 border-slate-200 hover:bg-white"
            }`}
          >
            <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Cuidar</span>
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("missoes")}
            className={`rounded-2xl py-2.5 px-3 font-display font-bold text-sm sm:text-base border-b-4 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              abaAtiva === "missoes"
                ? "bg-violet-500 text-white border-violet-700 shadow-md"
                : "bg-white/85 text-slate-700 border-slate-200 hover:bg-white"
            }`}
          >
            <Target className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Missões</span>
            <span
              className={`text-[11px] font-extrabold px-1.5 py-0.5 rounded-full ${
                abaAtiva === "missoes"
                  ? "bg-white/25 text-white"
                  : todasConcluidas
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {concluidasCount}/{missoesDaEstacao.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("lojinha")}
            className={`rounded-2xl py-2.5 px-3 font-display font-bold text-sm sm:text-base border-b-4 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              abaAtiva === "lojinha"
                ? "bg-amber-500 text-white border-amber-700 shadow-md"
                : "bg-white/85 text-slate-700 border-slate-200 hover:bg-white"
            }`}
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Lojinha</span>
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("trofeus")}
            className={`rounded-2xl py-2.5 px-3 font-display font-bold text-sm sm:text-base border-b-4 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              abaAtiva === "trofeus"
                ? "bg-emerald-500 text-white border-emerald-700 shadow-md"
                : "bg-white/85 text-slate-700 border-slate-200 hover:bg-white"
            }`}
          >
            <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Troféus</span>
          </button>
        </div>

        {abaAtiva === "cuidar" ? (
          <>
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

            {/* Quick Backpack Special Foods Strip */}
            {comidasDisponiveis.length > 0 && (
              <section className="bg-white/90 backdrop-blur-md rounded-3xl border-4 border-white shadow-[0_8px_24px_rgba(15,23,42,0.06)] p-3.5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="font-display font-bold text-sm text-slate-700 flex items-center gap-1.5">
                    <span>🎒</span>
                    <span>Comidinhas Especiais na Mochila</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setAbaAtiva("lojinha")}
                    className="text-xs font-extrabold text-amber-700 hover:text-amber-900 underline cursor-pointer"
                  >
                    Abrir Lojinha
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {comidasDisponiveis.map(({ comida, quantidade }) => (
                    <button
                      key={comida.codigo}
                      type="button"
                      disabled={ocupado}
                      onClick={() => usarComidaEspecial(comida.codigo)}
                      className="inline-flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 rounded-2xl px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm active:scale-95 transition cursor-pointer disabled:opacity-60"
                    >
                      <span className="text-base">{comida.emoji}</span>
                      <span>{comida.nome}</span>
                      <span className="bg-amber-200 text-amber-900 px-1.5 py-0.2 rounded-full text-[11px] font-extrabold">
                        x{quantidade}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : abaAtiva === "missoes" ? (
          /* SEASONAL MISSIONS PANEL */
          <section className="bg-white/95 backdrop-blur-md rounded-3xl border-4 border-white shadow-[0_12px_32px_rgba(15,23,42,0.1)] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
                  <span>{estacaoInfo.emoji}</span>
                  <span>Missões de {estacaoInfo.nome}</span>
                </h2>
                <p className="text-xs font-bold text-slate-500">
                  Rodada #{progressoAtual.cicloAtual} • Complete as 3 para ganhar o troféu {estacaoInfo.tituloMestre}!
                </p>
              </div>
              <span className="text-xs font-extrabold px-3 py-1.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                {concluidasCount} / {missoesDaEstacao.length} feitas
              </span>
            </div>

            {/* 3 Seasonal Mission Cards */}
            <div className="space-y-3">
              {missoesDaEstacao.map((missao) => {
                const concluida = progressoAtual.concluidasNoCiclo.includes(
                  missao.codigo
                );
                return (
                  <div
                    key={missao.codigo}
                    className={`rounded-2xl border-2 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                      concluida
                        ? "bg-emerald-50/80 border-emerald-200"
                        : "bg-slate-50/80 border-slate-200 hover:border-sky-300"
                    }`}
                  >
                    <div className="flex items-start sm:items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-white border-2 border-slate-100 shadow-sm flex items-center justify-center text-2xl shrink-0">
                        {missao.emoji}
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-base text-slate-800 leading-snug">
                          {missao.titulo}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500 mt-0.5">
                          {missao.descricao}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[11px] font-extrabold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                            +{missao.recompensaXp} XP
                          </span>
                          <span className="text-[11px] font-extrabold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                            +{missao.recompensaMoedas} 🪙
                          </span>
                        </div>
                      </div>
                    </div>

                    {concluida ? (
                      <div className="inline-flex items-center justify-center gap-1.5 bg-emerald-100 text-emerald-700 border border-emerald-300 font-display font-bold text-sm px-4 py-2 rounded-xl shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Concluída!</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() => setMissaoAberta(missao)}
                        className={`bg-gradient-to-r ${missao.corBotao} text-white font-display font-bold text-sm px-4 py-2.5 rounded-xl border-b-4 active:border-b-0 active:translate-y-0.5 shadow-sm inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition`}
                      >
                        <Play className="w-4 h-4 fill-white" />
                        <span>Fazer Missão</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Mestre da Estação + Renovar Missões Banner */}
            {todasConcluidas && (
              <div className="rounded-2xl bg-gradient-to-r from-amber-100 via-yellow-100 to-orange-100 border-2 border-amber-300 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3 text-center sm:text-left">
                  <div className="w-12 h-12 rounded-2xl bg-amber-400 text-white flex items-center justify-center shadow shrink-0">
                    <Trophy className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-base text-amber-950">
                      🏆 {estacaoInfo.tituloMestre} desbloqueado!
                    </p>
                    <p className="text-xs font-bold text-amber-800">
                      Você completou todas as missões desta rodada! Quer jogar de novo?
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={ocupado}
                  onClick={renovarMissoes}
                  className="bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-600 hover:to-fuchsia-600 text-white font-display font-bold text-sm px-5 py-2.5 rounded-xl border-b-4 border-violet-700 active:border-b-0 active:translate-y-0.5 shadow-md inline-flex items-center gap-2 shrink-0 cursor-pointer transition"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Renovar Missões</span>
                </button>
              </div>
            )}

            {/* Trophies Collection across all 4 seasons */}
            <div className="pt-3 border-t border-slate-100">
              <p className="font-display font-bold text-sm text-slate-700 mb-2 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>Troféus Mestre da Estação salvos</span>
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ESTACOES_LISTA.map((est) => {
                  const cfg = ESTACOES_CONFIG[est];
                  const qtd = missoes[est]?.trofeusMestre ?? 0;
                  return (
                    <div
                      key={est}
                      className={`rounded-2xl p-2.5 border text-center transition ${
                        qtd > 0
                          ? "bg-amber-50 border-amber-300 shadow-sm"
                          : "bg-slate-50 border-slate-200 opacity-65"
                      }`}
                    >
                      <div className="text-2xl">
                        {qtd > 0 ? "🏆" : cfg.emoji}
                      </div>
                      <p className="font-display font-bold text-xs text-slate-800 mt-0.5">
                        {cfg.nome}
                      </p>
                      <p className="text-[11px] font-bold text-slate-500">
                        {qtd > 0 ? `${qtd}x Mestre!` : "Ainda sem troféu"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        ) : abaAtiva === "lojinha" ? (
          <ShopPanel
            moedas={perfil.moedas}
            nomePet={perfil.nome_pet}
            inventario={inventario}
            ocupado={ocupado}
            onComprar={comprarItemLoja}
            onAlternarAcessorio={alternarAcessorio}
            onUsarComida={usarComidaEspecial}
          />
        ) : (
          <TrophyRoomPanel
            missoes={missoes}
            inventario={inventario}
            nomeJogador={perfil.nome_jogador}
            nomePet={perfil.nome_pet}
            estacaoAtual={perfil.estacao_atual}
            onIrParaEstacao={(est) => {
              void mudarEstacao(est);
              setAbaAtiva("missoes");
            }}
          />
        )}
      </div>

      {/* Subtle Footer with Save Code & New Pet Option */}
      <footer className="relative z-10 w-full max-w-2xl mt-5 flex flex-wrap items-center justify-between gap-2 px-2 text-xs text-slate-600">
        <button
          type="button"
          onClick={copiarCodigo}
          className="inline-flex items-center gap-1.5 bg-white/80 hover:bg-white px-3 py-1.5 rounded-full font-bold shadow-sm border border-white transition cursor-pointer"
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
            className="inline-flex items-center gap-1.5 bg-white/80 hover:bg-white px-3 py-1.5 rounded-full font-bold shadow-sm border border-white transition cursor-pointer text-slate-500 hover:text-rose-600"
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

      {/* Interactive Mini-Challenge Modal */}
      {missaoAberta && (
        <MissionModal
          missao={missaoAberta}
          tipoPet={perfil.tipo_pet}
          nomePet={perfil.nome_pet}
          salvando={salvandoMissao}
          onCompletar={aoCompletarMissao}
          onFechar={() => setMissaoAberta(null)}
        />
      )}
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
        <span
          className={`flex items-center gap-1.5 font-display font-bold text-sm ${corTexto}`}
        >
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
