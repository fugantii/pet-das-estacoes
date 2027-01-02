"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Utensils,
  Gamepad2,
  Moon,
  Droplets,
  Coins,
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
  Settings2,
  X,
  Pill,
} from "lucide-react";
import { InstallAppButton } from "./PwaManager";
import {
  BONUS_MESTRE_ESTACAO,
  calcularProgressoEvolucao,
  COMIDAS_CATALOG,
  ESTACOES_CONFIG,
  ESTACOES_LISTA,
  FASES_VIDA_CONFIG,
  getAcessoriosEquipados,
  getConquistaSecretaPorCodigo,
  getDataBrasilHoje,
  getMissoesDaEstacao,
  PET_CATALOG,
  PREMIO_CONQUISTA_MOEDAS,
  xpParaProximoNivel,
  type AcaoPet,
  type CodigoAcessorio,
  type CodigoComida,
  type CodigoConquistaSecreta,
  type Estacao,
  type FaseVida,
  type MissaoDefinicao,
  type PetGameState,
} from "@/lib/game";
import {
  definirSomAtivo,
  lerPreferenciaSom,
  tocarSomAlimentar,
  tocarSomBanho,
  tocarSomBrincar,
  tocarSomCarinhoOvo,
  tocarSomConquistaSecreta,
  tocarSomDormir,
  tocarSomEquipar,
  tocarSomEvolucao,
  tocarSomLimpar,
  tocarSomMoeda,
  tocarSomSubirNivel,
  tocarSomVitamina,
} from "@/lib/sound";
import { PetSvg, PoopSvg, type PetAnimacao } from "./PetSvg";
import {
  SeasonalAmbientOverlay,
  SeasonalStageBackdrop,
} from "./SeasonalScene";
import { MissionModal } from "./MissionModal";
import { ShopPanel } from "./ShopPanel";
import { TrophyRoomPanel } from "./TrophyRoomPanel";
import { KartRaceModal, type RaceFinishPayload } from "./KartRaceModal";
import { RiverRaidModal, type RiverRaidFinishPayload } from "./RiverRaidModal";
import { ArcadeHubPanel } from "./ArcadeHubPanel";
import {
  BauTesouroSvg,
  DailyChestModal,
  type DailyChestClaimPayload,
} from "./DailyChestModal";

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
    "pet" | "jogar" | "missoes" | "loja" | "trofeus"
  >("pet");
  const [somAtivo, setSomAtivo] = useState<boolean>(true);
  const [missaoAberta, setMissaoAberta] = useState<MissaoDefinicao | null>(
    null
  );
  const [corridaAberta, setCorridaAberta] = useState(false);
  const [corridaModoInicial, setCorridaModoInicial] = useState<
    "menu" | "livre" | "campeonato" | "oficina"
  >("menu");
  const [vooAberto, setVooAberto] = useState(false);
  const [mochilaAberta, setMochilaAberta] = useState(false);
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
  const [opcoesAbertas, setOpcoesAbertas] = useState(false);
  const [bauDiarioAberto, setBauDiarioAberto] = useState(false);
  const [conquistaBanner, setConquistaBanner] =
    useState<CodigoConquistaSecreta | null>(null);
  const [evolucaoBanner, setEvolucaoBanner] = useState<FaseVida | null>(null);
  const [limpandoAnim, setLimpandoAnim] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const conquistaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const evolucaoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
      if (conquistaTimerRef.current) clearTimeout(conquistaTimerRef.current);
      if (evolucaoTimerRef.current) clearTimeout(evolucaoTimerRef.current);
    };
  }, []);

  function dispararEvolucao(novaFase?: FaseVida | null) {
    if (!novaFase) return;
    tocarSomEvolucao();
    setAnimacao("evoluindo");
    setEvolucaoBanner(novaFase);
    if (evolucaoTimerRef.current) clearTimeout(evolucaoTimerRef.current);
    evolucaoTimerRef.current = setTimeout(() => {
      setEvolucaoBanner(null);
      setAnimacao("idle");
    }, 4500);
  }

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const resp = await fetch(`/api/pet?id=${estado.perfil.id}`);
        if (!resp.ok) return;
        const data = await resp.json();
        if (data.perfil && data.status) {
          setEstado((prev) => ({
            ...prev,
            perfil: data.perfil,
            status: data.status,
            missoes: data.missoes ?? prev.missoes,
            inventario: data.inventario ?? prev.inventario,
          }));
          if (data.evoluiuPara) {
            dispararEvolucao(data.evoluiuPara);
          }
        }
      } catch {
        // ignore background sync errors
      }
    }, 180_000);
    return () => clearInterval(interval);
  }, [estado.perfil.id]);

  function notificarConquistasDesbloqueadas(novas?: CodigoConquistaSecreta[]) {
    if (!novas || novas.length === 0) return;
    tocarSomConquistaSecreta();
    setConquistaBanner(novas[0]);
    if (conquistaTimerRef.current) clearTimeout(conquistaTimerRef.current);
    conquistaTimerRef.current = setTimeout(() => {
      setConquistaBanner(null);
    }, 4500);
  }

  const { perfil, status, missoes, inventario = [] } = estado;
  const bauDisponivelHoje = perfil.ultimo_bau_data !== getDataBrasilHoje();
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
  const evolucao = calcularProgressoEvolucao(perfil);
  const faseInfo = FASES_VIDA_CONFIG[evolucao.faseAtual];
  const proximaFaseInfo = evolucao.proximaFase
    ? FASES_VIDA_CONFIG[evolucao.proximaFase]
    : null;

  const precisaCuidado =
    perfil.fase_vida !== "ovo" &&
    (status.fome < 30 ||
      status.energia < 25 ||
      status.alegria < 30 ||
      status.higiene < 30 ||
      Boolean(status.esta_doente));
  const animacaoAtual: PetAnimacao =
    animacao === "evoluindo"
      ? "evoluindo"
      : animacao === "idle" && status.luz_apagada
      ? "dormindo"
      : animacao === "idle" && precisaCuidado
      ? "precisando"
      : animacao;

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
      acordar: "feliz",
      banho: "banho",
      limpar: "feliz",
      vitamina: "feliz",
      carinho_ovo: "feliz",
    };
    setAnimacao(mapaAnimacao[acao]);
    if (acao === "limpar") {
      setLimpandoAnim(true);
      setTimeout(() => setLimpandoAnim(false), 1200);
    }

    if (acao === "alimentar") tocarSomAlimentar();
    else if (acao === "banho") tocarSomBanho();
    else if (acao === "brincar" || acao === "acordar") tocarSomBrincar();
    else if (acao === "dormir") tocarSomDormir();
    else if (acao === "limpar") tocarSomLimpar();
    else if (acao === "vitamina") tocarSomVitamina();
    else if (acao === "carinho_ovo") tocarSomCarinhoOvo();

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
        if (data.evoluiuPara) {
          dispararEvolucao(data.evoluiuPara);
        } else if (data.subiuNivel) {
          setTimeout(() => tocarSomSubirNivel(), 250);
          agendarRetornoIdle(3000);
        } else {
          agendarRetornoIdle(acao === "dormir" ? 2000 : 2800);
        }
        notificarConquistasDesbloqueadas(data.novasConquistas);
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
        notificarConquistasDesbloqueadas(data.novasConquistas);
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
        notificarConquistasDesbloqueadas(data.novasConquistas);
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
        notificarConquistasDesbloqueadas(data.novasConquistas);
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
      className={`relative h-[100dvh] w-full overflow-hidden select-none bg-gradient-to-br ${estacaoInfo.gradienteFundo} flex flex-col transition-colors duration-700`}
    >
      {/* Dynamic Outer Weather Particles */}
      <SeasonalAmbientOverlay estacao={perfil.estacao_atual} />

      {/* Secret Achievement Unlocked Top Banner */}
      {conquistaBanner && (() => {
        const infoConq = getConquistaSecretaPorCodigo(conquistaBanner);
        return (
          <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[60] w-[92%] max-w-md animate-bounce">
            <div className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-500 text-white rounded-2xl border-2 border-amber-200 shadow-2xl px-4 py-3 flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center text-2xl shrink-0">
                {infoConq?.emoji ?? "🏆"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display font-bold text-sm leading-tight">
                  Conquista Secreta Desbloqueada! +{PREMIO_CONQUISTA_MOEDAS} Moedas
                </p>
                <p className="text-xs font-extrabold text-amber-200 truncate">
                  {infoConq?.titulo ?? "Mistério Resolvido!"}
                </p>
              </div>
            </div>
          </div>
        );
      })()}

      {/* FIXED TOP APP HEADER */}
      <div className="shrink-0 relative z-10 w-full max-w-2xl mx-auto px-3 pt-[max(0.5rem,env(safe-area-inset-top))] space-y-2">
        {/* Clean & Compact Header: Pet Name/Level (Left) • Coins (Center) • Sound & Gear (Right) */}
        <header className="bg-white/92 backdrop-blur-md rounded-2xl border-2 border-white shadow-[0_6px_20px_rgba(15,23,42,0.08)] px-3 py-2 flex items-center justify-between gap-2">
          {/* Left: Level + Pet Name + Slim XP */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white font-display font-bold text-base sm:text-lg flex items-center justify-center shadow-sm border-2 border-white shrink-0">
              {perfil.nivel}
            </div>
            <div className="min-w-0 flex-1 max-w-[140px] sm:max-w-[180px]">
              <div className="flex items-center gap-1">
                <h1 className="font-display text-sm sm:text-base font-bold text-slate-800 leading-none truncate">
                  {perfil.nome_pet}
                </h1>
                <span className="text-xs shrink-0" title={PET_CATALOG[perfil.tipo_pet].nome}>
                  {estacaoInfo.emoji}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <div className="flex-1 h-2 bg-slate-200/80 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 transition-all duration-500"
                    style={{ width: `${Math.max(6, xpPorcentagem)}%` }}
                  />
                </div>
                <span className="text-[10px] font-extrabold text-slate-600 shrink-0 tabular-nums">
                  Nv.{perfil.nivel}
                </span>
              </div>
            </div>
          </div>

          {/* Center: Coins Pill */}
          <div className="shrink-0 flex items-center gap-1.5 bg-amber-100 border-2 border-amber-300 rounded-full px-3 py-1 shadow-xs">
            <Coins className="w-4 h-4 text-amber-600 fill-amber-300 shrink-0" />
            <span className="font-display text-sm sm:text-base font-bold text-amber-950 tabular-nums">
              {perfil.moedas}
            </span>
          </div>

          {/* Right: 2 Discrete Icons (Sound & Backup Code Gear) */}
          <div className="flex items-center justify-end gap-1.5 shrink-0 flex-1">
            <button
              type="button"
              onClick={alternarSom}
              aria-pressed={somAtivo}
              aria-label={somAtivo ? "Desligar som" : "Ligar som"}
              title={somAtivo ? "Som ligado" : "Som desligado"}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-full border-2 shadow-xs transition cursor-pointer ${
                somAtivo
                  ? "bg-emerald-500 hover:bg-emerald-600 text-white border-white"
                  : "bg-slate-100 hover:bg-white text-slate-500 border-slate-200"
              }`}
            >
              {somAtivo ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4 text-rose-500" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setConfirmarNovo(false);
                setOpcoesAbertas(true);
              }}
              aria-label="Opções e código de transferência"
              title="Código de transferência e opções"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-slate-100 hover:bg-white border-2 border-white text-slate-700 shadow-xs transition cursor-pointer"
            >
              <Settings2 className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Compact & Sleek 4-Seasons Pill Selector */}
        <nav
          aria-label="Seletor de Estações do Ano"
          className="bg-white/90 backdrop-blur-md rounded-full border-2 border-white shadow-[0_4px_14px_rgba(15,23,42,0.06)] p-1"
        >
          <div className="grid grid-cols-4 gap-1">
            {ESTACOES_LISTA.map((est) => {
              const info = ESTACOES_CONFIG[est];
              const ativa = perfil.estacao_atual === est;
              return (
                <button
                  key={est}
                  type="button"
                  disabled={ocupado}
                  onClick={() => mudarEstacao(est)}
                  className={`rounded-full py-1.5 px-1.5 sm:px-2.5 font-display font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1 transition-all cursor-pointer disabled:opacity-70 ${
                    ativa
                      ? `bg-gradient-to-r ${info.corAtivo} border-b-2 shadow-sm`
                      : "text-slate-700 hover:bg-slate-100/80"
                  }`}
                >
                  <span className="shrink-0">{SEASON_ICONS[est]}</span>
                  <span className="truncate">{info.nome}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* SCROLLABLE MAIN APP CONTENT */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar relative z-10 w-full max-w-2xl mx-auto px-3 py-2 flex flex-col">
        {abaAtiva === "pet" ? (
          <div
            key="pet"
            className="animate-tab-enter flex-1 min-h-0 flex flex-col gap-2.5"
          >
            {/* CENTER STAGE: Dynamic Seasonal SVG Landscape + Animated Pet */}
            <section
              className={`relative overflow-hidden rounded-3xl border-4 border-white shadow-[0_12px_32px_rgba(15,23,42,0.12)] bg-gradient-to-b ${estacaoInfo.gradientePalco} px-3 pt-2.5 pb-3 flex-1 min-h-[220px] sm:min-h-[270px] flex flex-col items-center justify-between`}
            >
              <SeasonalStageBackdrop estacao={perfil.estacao_atual} />

              {/* Night / Light Off Overlay when sleeping */}
              {status.luz_apagada && (
                <div className="pointer-events-none absolute inset-0 z-[5] bg-slate-950/65 backdrop-blur-[1px] transition-opacity duration-700">
                  <div className="absolute top-3 right-6 text-3xl animate-pulse">
                    🌙
                  </div>
                  <span className="absolute top-7 left-10 text-sm text-amber-200 animate-pulse">
                    ✨
                  </span>
                  <span
                    className="absolute top-14 left-24 text-xs text-sky-200 animate-pulse"
                    style={{ animationDelay: "0.5s" }}
                  >
                    ⭐
                  </span>
                  <span
                    className="absolute top-12 right-20 text-sm text-amber-100 animate-pulse"
                    style={{ animationDelay: "1s" }}
                  >
                    ✨
                  </span>
                </div>
              )}

              {/* Evolution Celebration Banner */}
              {evolucaoBanner && (
                <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 z-30 flex justify-center pointer-events-none">
                  <div className="bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 border-4 border-white rounded-3xl px-5 py-3 shadow-2xl text-center animate-bounce">
                    <p className="font-display text-base sm:text-lg font-extrabold">
                      {evolucaoBanner === "bebe"
                        ? "🥚✨ O ovo chocou! Seu bichinho nasceu!"
                        : `✨🎉 Seu bichinho evoluiu para ${FASES_VIDA_CONFIG[evolucaoBanner].nome}!`}
                    </p>
                  </div>
                </div>
              )}

              {/* Age, Phase & Evolution Progress + Speech Bubble */}
              <div className="relative z-10 max-w-md w-full flex flex-col items-center gap-1.5">
                <div className="w-full flex items-center justify-between gap-2 bg-white/85 backdrop-blur-sm border border-white rounded-full px-3 py-1 shadow-xs">
                  <span className="text-[11px] font-extrabold text-slate-700 truncate">
                    {faseInfo.emoji} Idade: {evolucao.diasDeVida}{" "}
                    {evolucao.diasDeVida === 1 ? "dia" : "dias"} • Fase:{" "}
                    {faseInfo.nome}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="w-16 sm:w-20 h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500"
                        style={{
                          width: `${Math.max(8, evolucao.progressoPorcentagem)}%`,
                        }}
                      />
                    </div>
                    <span className="text-[10px] font-extrabold text-emerald-700 tabular-nums">
                      {proximaFaseInfo
                        ? `${evolucao.progressoPorcentagem}%`
                        : "Máx!"}
                    </span>
                  </div>
                </div>

                {ganhoFlutuante &&
                  (ganhoFlutuante.xp > 0 || ganhoFlutuante.moedas > 0) && (
                    <div className="inline-flex items-center gap-2 bg-amber-400 text-amber-950 font-display font-bold text-xs sm:text-sm px-3 py-0.5 rounded-full shadow-md border border-amber-200 animate-bounce">
                      <Sparkles className="w-3.5 h-3.5" />
                      {ganhoFlutuante.xp > 0 && (
                        <span>+{ganhoFlutuante.xp} XP</span>
                      )}
                      {ganhoFlutuante.moedas > 0 && (
                        <span>+{ganhoFlutuante.moedas} 🪙</span>
                      )}
                    </div>
                  )}

                <div className="bg-white/95 backdrop-blur-sm border-2 border-white rounded-2xl px-3.5 py-1.5 shadow-sm text-center">
                  <p className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                    {reacao}
                  </p>
                </div>
              </div>

              {/* Animated SVG Pet + Clickable Poops on the Floor */}
              <div className="relative z-10 my-auto flex items-end justify-center gap-2">
                {perfil.fase_vida === "ovo" ? (
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => executarAcao("carinho_ovo")}
                    title="Toque no ovo para dar carinho!"
                    className="group relative cursor-pointer focus:outline-none"
                  >
                    <PetSvg
                      tipo={perfil.tipo_pet}
                      faseVida={perfil.fase_vida}
                      estaDoente={status.esta_doente}
                      animacao={animacaoAtual}
                      acessoriosEquipados={acessoriosEquipados}
                      className="w-40 h-40 sm:w-52 sm:h-52 drop-shadow-md transition-transform group-hover:scale-105"
                    />
                    <span className="block -mt-2 text-[11px] font-display font-bold bg-amber-100/95 text-amber-900 border border-amber-300 rounded-full px-2.5 py-0.5 shadow-xs">
                      💛 Toque para dar carinho ({evolucao.progressoPorcentagem}%)
                    </span>
                  </button>
                ) : (
                  <PetSvg
                    tipo={perfil.tipo_pet}
                    faseVida={perfil.fase_vida}
                    estaDoente={status.esta_doente}
                    animacao={animacaoAtual}
                    acessoriosEquipados={acessoriosEquipados}
                    className="w-40 h-40 sm:w-52 sm:h-52 drop-shadow-md"
                  />
                )}

                {/* Cute clickable poops on the floor */}
                {status.cocozinhos > 0 && (
                  <div className="flex flex-col sm:flex-row items-center gap-1 pb-3">
                    {Array.from({ length: status.cocozinhos }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={ocupado}
                        onClick={() => executarAcao("limpar")}
                        title="Toque para limpar!"
                        className="cursor-pointer hover:scale-110 active:scale-90 transition-transform animate-bounce"
                        style={{ animationDelay: `${idx * 0.2}s` }}
                      >
                        <PoopSvg className="w-9 h-9 sm:w-11 sm:h-11 drop-shadow" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Broom sparkle feedback when cleaning */}
                {limpandoAnim && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
                    <span className="text-4xl animate-bounce">🧹✨</span>
                  </div>
                )}
              </div>

              {/* Special Foods Quick Backpack Pill (Bottom-Left Corner if any) */}
              {comidasDisponiveis.length > 0 && (
                <div className="absolute bottom-2.5 left-2.5 z-20">
                  {mochilaAberta && (
                    <div className="mb-1.5 bg-white/95 backdrop-blur-md border-2 border-amber-300 rounded-2xl p-2 shadow-xl flex flex-wrap gap-1.5 max-w-[220px]">
                      {comidasDisponiveis.map(({ comida, quantidade }) => (
                        <button
                          key={comida.codigo}
                          type="button"
                          disabled={ocupado}
                          onClick={() => {
                            setMochilaAberta(false);
                            void usarComidaEspecial(comida.codigo);
                          }}
                          className="inline-flex items-center gap-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-xl px-2 py-1 text-xs font-bold text-slate-800 cursor-pointer"
                        >
                          <span>{comida.emoji}</span>
                          <span>x{quantidade}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setMochilaAberta((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 bg-white/90 hover:bg-white border-2 border-amber-300 rounded-2xl px-2.5 py-1.5 shadow-sm text-xs font-display font-bold text-amber-950 cursor-pointer transition"
                  >
                    <span>🎒</span>
                    <span>Comidinhas</span>
                  </button>
                </div>
              )}

              {/* Daily Treasure Chest Corner Button (Never covers scenery/pet) */}
              <button
                type="button"
                onClick={() => setBauDiarioAberto(true)}
                aria-label="Abrir Baú de Presente Diário"
                title={
                  bauDisponivelHoje
                    ? "Baú de Presente Diário disponível!"
                    : "Ver trilha do Baú Diário"
                }
                className={`absolute bottom-2.5 right-2.5 z-20 flex flex-col items-center gap-0.5 rounded-2xl px-2 py-1.5 border-2 transition cursor-pointer ${
                  bauDisponivelHoje
                    ? "bg-amber-100/95 border-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.65)] animate-bounce"
                    : "bg-white/90 hover:bg-white border-white shadow-sm"
                }`}
              >
                <div className="w-10 h-8 sm:w-11 sm:h-9">
                  <BauTesouroSvg
                    aberto={!bauDisponivelHoje}
                    brilhando={bauDisponivelHoje}
                  />
                </div>
                <span className="font-display font-bold text-[10px] text-amber-950 leading-none">
                  {bauDisponivelHoje ? "Baú! ✨" : "Baú ✓"}
                </span>
              </button>
            </section>

            {/* 4 SLIM COLORED STATUS BARS */}
            <section className="shrink-0 bg-white/92 backdrop-blur-md rounded-2xl border-2 border-white shadow-[0_6px_18px_rgba(15,23,42,0.06)] px-3 py-2.5">
              <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                <StatusBar
                  titulo="Fome"
                  valor={status.fome}
                  corBarra="from-orange-400 to-amber-500"
                  corFundo="bg-orange-100"
                  corTexto="text-orange-800"
                  icone={<Cookie className="w-3.5 h-3.5 text-orange-600" />}
                />
                <StatusBar
                  titulo="Energia"
                  valor={status.energia}
                  corBarra="from-yellow-400 to-amber-400"
                  corFundo="bg-yellow-100"
                  corTexto="text-amber-800"
                  icone={
                    <Zap className="w-3.5 h-3.5 text-amber-600 fill-amber-400" />
                  }
                />
                <StatusBar
                  titulo="Alegria"
                  valor={status.alegria}
                  corBarra="from-pink-400 to-rose-500"
                  corFundo="bg-pink-100"
                  corTexto="text-pink-800"
                  icone={
                    <Heart className="w-3.5 h-3.5 text-pink-600 fill-pink-400" />
                  }
                />
                <StatusBar
                  titulo="Higiene"
                  valor={status.higiene}
                  corBarra="from-cyan-400 to-sky-500"
                  corFundo="bg-cyan-100"
                  corTexto="text-cyan-800"
                  icone={<ShowerHead className="w-3.5 h-3.5 text-cyan-700" />}
                />
              </div>
            </section>

            {/* URGENT TAMAGOTCHI ALERTS: Vitamin & Clean Poop */}
            {(status.esta_doente || status.cocozinhos > 0) && (
              <section className="shrink-0 flex flex-wrap items-center justify-center gap-2">
                {status.esta_doente && (
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => executarAcao("vitamina")}
                    className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-display font-bold text-sm px-4 py-2.5 rounded-2xl border-b-4 border-rose-700 shadow-md animate-pulse cursor-pointer"
                  >
                    <Pill className="w-5 h-5" />
                    <span>Dar Vitamina! 💊</span>
                  </button>
                )}
                {status.cocozinhos > 0 && (
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => executarAcao("limpar")}
                    className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-sm px-4 py-2.5 rounded-2xl border-b-4 border-amber-700 shadow-md cursor-pointer"
                  >
                    <span>🧹 Limpar ({status.cocozinhos})</span>
                  </button>
                )}
              </section>
            )}

            {/* 4 BIG TACTILE 3D CARE BUTTONS */}
            <section className="shrink-0 grid grid-cols-4 gap-2 sm:gap-3">
              <ActionButton
                titulo={perfil.fase_vida === "ovo" ? "Carinho" : "Alimentar"}
                subtitulo={perfil.fase_vida === "ovo" ? "+Carinho" : "+15 XP"}
                cor="bg-orange-400 hover:bg-orange-500 border-orange-600"
                icone={<Utensils className="w-6 h-6 sm:w-7 sm:h-7" />}
                disabled={ocupado}
                onClick={() =>
                  executarAcao(
                    perfil.fase_vida === "ovo" ? "carinho_ovo" : "alimentar"
                  )
                }
              />
              <ActionButton
                titulo="Brincar"
                subtitulo={perfil.fase_vida === "ovo" ? "+Carinho" : "+25 XP"}
                cor="bg-pink-500 hover:bg-pink-600 border-pink-700"
                icone={<Gamepad2 className="w-6 h-6 sm:w-7 sm:h-7" />}
                disabled={ocupado}
                onClick={() =>
                  executarAcao(
                    perfil.fase_vida === "ovo" ? "carinho_ovo" : "brincar"
                  )
                }
              />
              <ActionButton
                titulo={status.luz_apagada ? "Acordar" : "Dormir"}
                subtitulo={status.luz_apagada ? "Acender luz" : "Apagar luz"}
                cor={
                  status.luz_apagada
                    ? "bg-amber-500 hover:bg-amber-600 border-amber-700"
                    : "bg-indigo-500 hover:bg-indigo-600 border-indigo-700"
                }
                icone={
                  status.luz_apagada ? (
                    <Sun className="w-6 h-6 sm:w-7 sm:h-7" />
                  ) : (
                    <Moon className="w-6 h-6 sm:w-7 sm:h-7" />
                  )
                }
                disabled={ocupado || perfil.fase_vida === "ovo"}
                onClick={() =>
                  executarAcao(status.luz_apagada ? "acordar" : "dormir")
                }
              />
              <ActionButton
                titulo={status.cocozinhos > 0 ? "Limpar" : "Banho"}
                subtitulo={status.cocozinhos > 0 ? "Limpar tudo" : "+15 XP"}
                cor="bg-cyan-500 hover:bg-cyan-600 border-cyan-700"
                icone={<Droplets className="w-6 h-6 sm:w-7 sm:h-7" />}
                disabled={ocupado || perfil.fase_vida === "ovo"}
                onClick={() =>
                  executarAcao(status.cocozinhos > 0 ? "limpar" : "banho")
                }
              />
            </section>
          </div>
        ) : abaAtiva === "jogar" ? (
          <div key="jogar" className="animate-tab-enter">
            <ArcadeHubPanel
              nomePet={perfil.nome_pet}
              estacaoAtual={perfil.estacao_atual}
              recordeCorrida={estado.recordeCorrida}
              recordeRiverRaid={perfil.recorde_river_raid}
              ocupado={ocupado}
              onAbrirCorrida={(modo) => {
                setCorridaModoInicial(modo);
                setCorridaAberta(true);
              }}
              onAbrirVoo={() => setVooAberto(true)}
            />
          </div>
        ) : abaAtiva === "missoes" ? (
          /* SEASONAL MISSIONS PANEL */
          <section
            key="missoes"
            className="animate-tab-enter bg-white/95 backdrop-blur-md rounded-3xl border-4 border-white shadow-[0_12px_32px_rgba(15,23,42,0.1)] p-4 sm:p-5 space-y-4"
          >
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
        ) : abaAtiva === "loja" ? (
          <div key="loja" className="animate-tab-enter space-y-2.5">
            {reacao && (
              <div className="bg-white/95 border-2 border-amber-200 rounded-2xl px-3.5 py-2 shadow-sm text-center">
                <p className="text-xs sm:text-sm font-bold text-slate-800">
                  {reacao}
                </p>
              </div>
            )}
            <ShopPanel
              moedas={perfil.moedas}
              nomePet={perfil.nome_pet}
              inventario={inventario}
              ocupado={ocupado}
              onComprar={comprarItemLoja}
              onAlternarAcessorio={alternarAcessorio}
              onUsarComida={usarComidaEspecial}
              onAbrirOficina={() => {
                setCorridaModoInicial("oficina");
                setCorridaAberta(true);
              }}
            />
          </div>
        ) : (
          <div key="trofeus" className="animate-tab-enter">
            <TrophyRoomPanel
              missoes={missoes}
              inventario={inventario}
              recordeCorrida={estado.recordeCorrida}
              conquistasSecretas={perfil.conquistas_secretas ?? []}
              nomeJogador={perfil.nome_jogador}
              nomePet={perfil.nome_pet}
              estacaoAtual={perfil.estacao_atual}
              onIrParaEstacao={(est) => {
                void mudarEstacao(est);
                setAbaAtiva("missoes");
              }}
            />
          </div>
        )}
      </div>

      {/* FIXED 5-TAB BOTTOM NAVIGATION BAR */}
      <nav
        aria-label="Navegação principal"
        className="shrink-0 relative z-20 w-full bg-white/95 backdrop-blur-md border-t-2 border-white shadow-[0_-8px_24px_rgba(15,23,42,0.08)] pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] px-2"
      >
        <div className="max-w-2xl mx-auto grid grid-cols-5 gap-1.5">
          <button
            type="button"
            onClick={() => setAbaAtiva("pet")}
            className={`min-h-[56px] rounded-2xl py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 font-display font-bold text-[11px] sm:text-xs transition cursor-pointer ${
              abaAtiva === "pet"
                ? "bg-sky-500 text-white border-b-[3px] border-sky-700 shadow-md"
                : "text-slate-600 hover:bg-slate-100/80"
            }`}
          >
            <Heart
              className={`w-5 h-5 sm:w-6 sm:h-6 ${
                abaAtiva === "pet" ? "fill-white text-white" : "text-rose-500"
              }`}
            />
            <span>Pet</span>
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("jogar")}
            className={`min-h-[56px] rounded-2xl py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 font-display font-bold text-[11px] sm:text-xs transition cursor-pointer ${
              abaAtiva === "jogar"
                ? "bg-fuchsia-500 text-white border-b-[3px] border-fuchsia-700 shadow-md"
                : "text-slate-600 hover:bg-slate-100/80"
            }`}
          >
            <Gamepad2
              className={`w-5 h-5 sm:w-6 sm:h-6 ${
                abaAtiva === "jogar" ? "text-white" : "text-fuchsia-500"
              }`}
            />
            <span>Jogar</span>
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("missoes")}
            className={`relative min-h-[56px] rounded-2xl py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 font-display font-bold text-[11px] sm:text-xs transition cursor-pointer ${
              abaAtiva === "missoes"
                ? "bg-violet-500 text-white border-b-[3px] border-violet-700 shadow-md"
                : "text-slate-600 hover:bg-slate-100/80"
            }`}
          >
            <div className="relative">
              <Target
                className={`w-5 h-5 sm:w-6 sm:h-6 ${
                  abaAtiva === "missoes" ? "text-white" : "text-violet-500"
                }`}
              />
              <span
                className={`absolute -top-1.5 -right-3 text-[9px] font-extrabold px-1.5 py-0.2 rounded-full border ${
                  abaAtiva === "missoes"
                    ? "bg-white text-violet-700 border-violet-300"
                    : todasConcluidas
                    ? "bg-emerald-500 text-white border-white"
                    : "bg-amber-400 text-amber-950 border-white"
                }`}
              >
                {concluidasCount}/{missoesDaEstacao.length}
              </span>
            </div>
            <span>Missões</span>
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("loja")}
            className={`min-h-[56px] rounded-2xl py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 font-display font-bold text-[11px] sm:text-xs transition cursor-pointer ${
              abaAtiva === "loja"
                ? "bg-amber-500 text-white border-b-[3px] border-amber-700 shadow-md"
                : "text-slate-600 hover:bg-slate-100/80"
            }`}
          >
            <ShoppingBag
              className={`w-5 h-5 sm:w-6 sm:h-6 ${
                abaAtiva === "loja" ? "text-white" : "text-amber-500"
              }`}
            />
            <span>Loja</span>
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("trofeus")}
            className={`relative min-h-[56px] rounded-2xl py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 font-display font-bold text-[11px] sm:text-xs transition cursor-pointer ${
              abaAtiva === "trofeus"
                ? "bg-emerald-500 text-white border-b-[3px] border-emerald-700 shadow-md"
                : "text-slate-600 hover:bg-slate-100/80"
            }`}
          >
            <div className="relative">
              <Trophy
                className={`w-5 h-5 sm:w-6 sm:h-6 ${
                  abaAtiva === "trofeus" ? "text-white" : "text-emerald-500"
                }`}
              />
              {totalTrofeus > 0 && (
                <span
                  className={`absolute -top-1.5 -right-3 text-[9px] font-extrabold px-1.5 py-0.2 rounded-full border ${
                    abaAtiva === "trofeus"
                      ? "bg-white text-emerald-700 border-emerald-300"
                      : "bg-amber-400 text-amber-950 border-white"
                  }`}
                >
                  {totalTrofeus}
                </span>
              )}
            </div>
            <span>Troféus</span>
          </button>
        </div>
      </nav>

      {/* Pet Options / Save Code Modal */}
      {opcoesAbertas && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-opcoes-pet"
          onClick={() => setOpcoesAbertas(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-[1.75rem] border-4 border-sky-100 shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="titulo-opcoes-pet"
                className="font-display text-lg font-bold text-slate-800"
              >
                Opções do {perfil.nome_pet}
              </h2>
              <button
                type="button"
                onClick={() => setOpcoesAbertas(false)}
                aria-label="Fechar opções"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-center">
              <InstallAppButton />
            </div>

            <div className="bg-sky-50 border-2 border-sky-100 rounded-2xl p-3 space-y-2">
              <p className="text-xs font-bold text-slate-600">
                Guarde o código para abrir o {perfil.nome_pet} em outro celular ou
                tablet:
              </p>
              <button
                type="button"
                onClick={copiarCodigo}
                className="w-full inline-flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-display font-bold text-sm px-4 py-2.5 rounded-xl border-b-4 border-sky-700 active:border-b-0 active:translate-y-0.5 transition cursor-pointer"
              >
                {copiado ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Código copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copiar código do {perfil.nome_pet}</span>
                  </>
                )}
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100">
              {!confirmarNovo ? (
                <button
                  type="button"
                  onClick={() => setConfirmarNovo(true)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 font-display font-bold text-sm px-4 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Adotar outro bichinho</span>
                </button>
              ) : (
                <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3 text-center space-y-2.5">
                  <p className="text-xs font-bold text-rose-700">
                    Quer mesmo trocar de bichinho neste aparelho?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOpcoesAbertas(false);
                        onTrocarBichinho();
                      }}
                      className="flex-1 font-display font-bold text-sm text-white bg-rose-500 hover:bg-rose-600 py-2 rounded-xl border-b-4 border-rose-700 active:border-b-0 cursor-pointer"
                    >
                      Sim, trocar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmarNovo(false)}
                      className="flex-1 font-display font-bold text-sm text-slate-600 bg-white hover:bg-slate-100 py-2 rounded-xl border border-slate-200 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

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

      {/* Daily Treasure Chest Modal */}
      {bauDiarioAberto && (
        <DailyChestModal
          perfil={perfil}
          onResgatado={(payload: DailyChestClaimPayload) => {
            setEstado({
              perfil: payload.perfil,
              status: payload.status,
              missoes: payload.missoes,
              inventario: payload.inventario,
              recordeCorrida: payload.recordeCorrida ?? estado.recordeCorrida,
            });
            setReacao(payload.reacao);
            setAnimacao("feliz");
            setGanhoFlutuante({
              xp: payload.xpGanho,
              moedas: payload.moedasGanhas,
              subiuNivel: payload.subiuNivel,
            });
            notificarConquistasDesbloqueadas(payload.novasConquistas);
            agendarRetornoIdle(3800);
          }}
          onFechar={() => setBauDiarioAberto(false)}
        />
      )}

      {/* Kart Race Minigame Modal */}
      {corridaAberta && (
        <KartRaceModal
          perfil={perfil}
          acessoriosEquipados={acessoriosEquipados}
          recordeAtual={
            estado.recordeCorrida ?? {
              melhor_pontuacao: 0,
              melhor_distancia: 0,
              total_corridas: 0,
              melhor_estacao: perfil.estacao_atual,
            }
          }
          somAtivo={somAtivo}
          modoInicial={corridaModoInicial}
          onAlternarSom={alternarSom}
          onPerfilAtualizado={(novoPerfil, novasConquistas) => {
            setEstado((prev) => ({
              ...prev,
              perfil: novoPerfil,
            }));
            notificarConquistasDesbloqueadas(novasConquistas);
          }}
          onCorridaFinalizada={(payload: RaceFinishPayload) => {
            setEstado({
              perfil: payload.perfil,
              status: payload.status,
              missoes: payload.missoes,
              inventario: payload.inventario,
              recordeCorrida: payload.recordeCorrida,
            });
            setReacao(payload.reacao);
            setAnimacao("feliz");
            setGanhoFlutuante({
              xp: payload.xpGanho,
              moedas: payload.moedasGanhas,
              subiuNivel: payload.subiuNivel,
            });
            notificarConquistasDesbloqueadas(payload.novasConquistas);
            agendarRetornoIdle(3800);
          }}
          onFechar={() => setCorridaAberta(false)}
        />
      )}

      {/* River Raid "Voo das Estações" Minigame Modal */}
      {vooAberto && (
        <RiverRaidModal
          perfil={perfil}
          somAtivo={somAtivo}
          onAlternarSom={alternarSom}
          onVooFinalizado={(payload: RiverRaidFinishPayload) => {
            setEstado({
              perfil: payload.perfil,
              status: payload.status,
              missoes: payload.missoes,
              inventario: payload.inventario,
              recordeCorrida: payload.recordeCorrida,
            });
            setReacao(payload.reacao);
            setAnimacao("feliz");
            setGanhoFlutuante({
              xp: payload.xpGanho,
              moedas: payload.moedasGanhas,
              subiuNivel: payload.subiuNivel,
            });
            notificarConquistasDesbloqueadas(payload.novasConquistas);
            agendarRetornoIdle(3800);
          }}
          onFechar={() => setVooAberto(false)}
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
      <div className="flex items-center justify-between mb-0.5">
        <span
          className={`flex items-center gap-1 font-display font-bold text-xs ${corTexto}`}
        >
          {icone}
          {titulo}
          {baixo && (
            <span className="text-[10px] bg-rose-100 text-rose-600 px-1.5 py-0.2 rounded-full font-sans font-extrabold animate-pulse">
              !
            </span>
          )}
        </span>
        <span className="font-display font-bold text-xs text-slate-700">
          {valor}%
        </span>
      </div>
      <div
        className={`w-full h-3 rounded-full ${corFundo} p-0.5 overflow-hidden border border-white shadow-inner`}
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
      className={`${cor} text-white rounded-2xl sm:rounded-3xl py-2.5 px-1.5 sm:p-3.5 border-b-[5px] active:border-b-0 active:translate-y-1 shadow-md transition-all duration-150 flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-60`}
    >
      <div className="bg-white/20 p-2 rounded-xl sm:rounded-2xl">{icone}</div>
      <span className="font-display text-xs sm:text-base font-bold leading-tight">
        {titulo}
      </span>
      <span className="text-[10px] sm:text-[11px] font-extrabold text-white/90 tracking-wide">
        {subtitulo}
      </span>
    </button>
  );
}
