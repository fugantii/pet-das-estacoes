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
  Settings2,
  X,
  Flag,
} from "lucide-react";
import { InstallAppButton } from "./PwaManager";
import {
  BONUS_MESTRE_ESTACAO,
  COMIDAS_CATALOG,
  ESTACOES_CONFIG,
  ESTACOES_LISTA,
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
  type MissaoDefinicao,
  type PetGameState,
} from "@/lib/game";
import {
  definirSomAtivo,
  lerPreferenciaSom,
  tocarSomAlimentar,
  tocarSomBanho,
  tocarSomBrincar,
  tocarSomConquistaSecreta,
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
import { KartRaceModal, type RaceFinishPayload } from "./KartRaceModal";
import { RiverRaidModal, type RiverRaidFinishPayload } from "./RiverRaidModal";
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
    "cuidar" | "missoes" | "lojinha" | "trofeus"
  >("cuidar");
  const [somAtivo, setSomAtivo] = useState<boolean>(true);
  const [missaoAberta, setMissaoAberta] = useState<MissaoDefinicao | null>(
    null
  );
  const [corridaAberta, setCorridaAberta] = useState(false);
  const [vooAberto, setVooAberto] = useState(false);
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
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const conquistaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    };
  }, []);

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
        notificarConquistasDesbloqueadas(data.novasConquistas);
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
        {/* Top Utility Row: Brand, Install App, Sound & Options */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full border-2 border-white shadow-sm min-w-0">
            <span className="text-sm sm:text-base shrink-0">🐾</span>
            <span className="font-display font-bold text-xs sm:text-sm text-slate-700 truncate">
              Pet das Estações
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <InstallAppButton />

            <button
              type="button"
              onClick={alternarSom}
              aria-pressed={somAtivo}
              aria-label={somAtivo ? "Desligar som" : "Ligar som"}
              className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full border-2 font-display font-bold text-xs shadow-sm transition cursor-pointer ${
                somAtivo
                  ? "bg-emerald-500 hover:bg-emerald-600 text-white border-white"
                  : "bg-white/90 hover:bg-white text-slate-600 border-slate-200"
              }`}
            >
              {somAtivo ? (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Som</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-rose-500" />
                  <span className="hidden sm:inline">Mudo</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setConfirmarNovo(false);
                setOpcoesAbertas(true);
              }}
              aria-label="Opções e código do bichinho"
              title="Opções e código salvo"
              className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white border-2 border-white text-slate-600 shadow-sm transition cursor-pointer"
            >
              <Settings2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Season Selector Bar */}
        <nav
          aria-label="Seletor de Estações do Ano"
          className="bg-white/90 backdrop-blur-md rounded-2xl border-2 border-white shadow-[0_6px_18px_rgba(15,23,42,0.07)] p-1.5"
        >
          <div className="grid grid-cols-4 gap-1.5">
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
                  className={`relative rounded-xl py-1.5 px-1 sm:px-2.5 border-b-[3px] font-display font-bold text-[11px] sm:text-sm flex items-center justify-center gap-1 transition-all cursor-pointer disabled:opacity-70 ${
                    ativa
                      ? `bg-gradient-to-r ${info.corAtivo} shadow-sm`
                      : "bg-slate-50/90 hover:bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <span className="shrink-0">{SEASON_ICONS[est]}</span>
                  <span className="truncate">{info.nome}</span>
                  {trofeus > 0 && (
                    <span
                      title={`${info.tituloMestre} (${trofeus}x)`}
                      className={`text-[9px] px-1 rounded-full font-extrabold shrink-0 ${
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

        {/* Compact Pet Header: Level, XP & Coins */}
        <header className="bg-white/90 backdrop-blur-md rounded-2xl border-2 border-white shadow-[0_6px_20px_rgba(15,23,42,0.07)] px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-400 text-white font-display font-bold text-lg flex items-center justify-center shadow-sm border-2 border-white shrink-0">
                {perfil.nivel}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h1 className="font-display text-lg sm:text-xl font-bold text-slate-800 leading-none truncate">
                    {perfil.nome_pet}
                  </h1>
                  <span
                    className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full border shrink-0 ${estacaoInfo.corBadge}`}
                  >
                    {estacaoInfo.emoji} {PET_CATALOG[perfil.tipo_pet].nome}
                  </span>
                </div>
                <p className="text-[11px] font-bold text-slate-500 mt-0.5 truncate">
                  Nível {perfil.nivel} • {perfil.nome_jogador}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {totalTrofeus > 0 && (
                <button
                  type="button"
                  onClick={() => setAbaAtiva("trofeus")}
                  className="flex items-center gap-1 bg-violet-100 border-2 border-violet-300 rounded-xl px-2.5 py-1 shadow-sm cursor-pointer hover:bg-violet-200 transition"
                  title="Abrir Sala de Troféus"
                >
                  <Trophy className="w-3.5 h-3.5 text-violet-600" />
                  <span className="font-display text-sm font-bold text-violet-900">
                    {totalTrofeus}
                  </span>
                </button>
              )}

              <div className="flex items-center gap-1.5 bg-amber-100 border-2 border-amber-300 rounded-xl px-2.5 py-1 shadow-sm">
                <Coins className="w-4 h-4 text-amber-500 fill-amber-300" />
                <span className="font-display text-sm sm:text-base font-bold text-amber-900">
                  {perfil.moedas}
                </span>
              </div>
            </div>
          </div>

          {/* Slim XP Progress Bar */}
          <div className="mt-2 flex items-center gap-2">
            <span className="flex items-center gap-1 text-[11px] font-extrabold text-purple-600 shrink-0">
              <Star className="w-3 h-3 text-purple-500 fill-purple-400" />
              XP
            </span>
            <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200 p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 transition-all duration-500"
                style={{ width: `${Math.max(4, xpPorcentagem)}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-slate-500 shrink-0">
              {perfil.xp}/{xpNecessario}
            </span>
          </div>
        </header>
      </div>

      {/* SCROLLABLE MAIN APP CONTENT */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar relative z-10 w-full max-w-2xl mx-auto px-3 py-2 flex flex-col gap-2.5">
        {abaAtiva === "cuidar" ? (
          <>
            {/* CENTER STAGE: Dynamic Seasonal SVG Landscape + Animated Pet */}
            <section
              className={`relative overflow-hidden rounded-[1.75rem] border-4 border-white shadow-[0_12px_32px_rgba(15,23,42,0.1)] bg-gradient-to-b ${estacaoInfo.gradientePalco} px-3 pt-3 pb-3 flex-1 min-h-[210px] sm:min-h-[270px] flex flex-col items-center justify-between`}
            >
              <SeasonalStageBackdrop estacao={perfil.estacao_atual} />

              {/* Speech Bubble & Reward Toast */}
              <div className="relative z-10 max-w-md w-full flex flex-col items-center">
                {ganhoFlutuante &&
                  (ganhoFlutuante.xp > 0 || ganhoFlutuante.moedas > 0) && (
                    <div className="mb-1.5 inline-flex items-center gap-2 bg-amber-400 text-amber-950 font-display font-bold text-xs sm:text-sm px-3 py-0.5 rounded-full shadow-md animate-bounce">
                      <Sparkles className="w-3.5 h-3.5" />
                      {ganhoFlutuante.xp > 0 && (
                        <span>+{ganhoFlutuante.xp} XP</span>
                      )}
                      {ganhoFlutuante.moedas > 0 && (
                        <span>+{ganhoFlutuante.moedas} 🪙</span>
                      )}
                    </div>
                  )}

                <div className="bg-white/95 backdrop-blur-sm border-2 border-sky-200 rounded-2xl px-3.5 py-2 shadow-sm text-center">
                  <p className="text-xs sm:text-sm font-bold text-slate-700 leading-snug">
                    {reacao}
                  </p>
                </div>
              </div>

              {/* Animated SVG Pet */}
              <div className="relative z-10 my-auto">
                <PetSvg
                  tipo={perfil.tipo_pet}
                  animacao={animacaoAtual}
                  acessoriosEquipados={acessoriosEquipados}
                  className="w-36 h-36 sm:w-52 sm:h-52"
                />
              </div>

              {/* Daily Treasure Chest Floating Button */}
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
                    : "bg-white/85 hover:bg-white border-white/90 shadow-sm opacity-90"
                }`}
              >
                <div className="w-11 h-9 sm:w-12 sm:h-10">
                  <BauTesouroSvg
                    aberto={!bauDisponivelHoje}
                    brilhando={bauDisponivelHoje}
                  />
                </div>
                <span className="font-display font-bold text-[10px] text-amber-900 leading-none">
                  {bauDisponivelHoje ? "Baú! ✨" : "Baú ✓"}
                </span>
              </button>
            </section>

            {/* 4 COLORED STATUS BARS (2x2 compact grid for mobile) */}
            <section className="shrink-0 bg-white/90 backdrop-blur-md rounded-2xl border-2 border-white shadow-[0_6px_20px_rgba(15,23,42,0.06)] px-3 py-2.5">
              <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                <StatusBar
                  titulo="Fome"
                  valor={status.fome}
                  corBarra="from-orange-400 to-amber-500"
                  corFundo="bg-orange-100"
                  corTexto="text-orange-700"
                  icone={<Cookie className="w-3.5 h-3.5 text-orange-500" />}
                />
                <StatusBar
                  titulo="Energia"
                  valor={status.energia}
                  corBarra="from-yellow-400 to-amber-400"
                  corFundo="bg-yellow-100"
                  corTexto="text-amber-700"
                  icone={
                    <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  }
                />
                <StatusBar
                  titulo="Alegria"
                  valor={status.alegria}
                  corBarra="from-pink-400 to-rose-500"
                  corFundo="bg-pink-100"
                  corTexto="text-pink-700"
                  icone={
                    <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-400" />
                  }
                />
                <StatusBar
                  titulo="Higiene"
                  valor={status.higiene}
                  corBarra="from-cyan-400 to-sky-500"
                  corFundo="bg-cyan-100"
                  corTexto="text-cyan-700"
                  icone={<ShowerHead className="w-3.5 h-3.5 text-cyan-600" />}
                />
              </div>
            </section>

            {/* 4 BIG ACTION BUTTONS */}
            <section className="shrink-0 grid grid-cols-4 gap-2 sm:gap-3">
              <ActionButton
                titulo="Alimentar"
                subtitulo="+15 XP"
                cor="bg-orange-400 hover:bg-orange-500 border-orange-600"
                icone={<Utensils className="w-6 h-6 sm:w-7 sm:h-7" />}
                disabled={ocupado}
                onClick={() => executarAcao("alimentar")}
              />
              <ActionButton
                titulo="Brincar"
                subtitulo="+25 XP"
                cor="bg-pink-500 hover:bg-pink-600 border-pink-700"
                icone={<Gamepad2 className="w-6 h-6 sm:w-7 sm:h-7" />}
                disabled={ocupado}
                onClick={() => executarAcao("brincar")}
              />
              <ActionButton
                titulo="Dormir"
                subtitulo="+12 XP"
                cor="bg-indigo-500 hover:bg-indigo-600 border-indigo-700"
                icone={<Moon className="w-6 h-6 sm:w-7 sm:h-7" />}
                disabled={ocupado}
                onClick={() => executarAcao("dormir")}
              />
              <ActionButton
                titulo="Banho"
                subtitulo="+15 XP"
                cor="bg-cyan-500 hover:bg-cyan-600 border-cyan-700"
                icone={<Droplets className="w-6 h-6 sm:w-7 sm:h-7" />}
                disabled={ocupado}
                onClick={() => executarAcao("banho")}
              />
            </section>

            {/* Highlight Kart Race Button */}
            <button
              type="button"
              disabled={ocupado}
              onClick={() => setCorridaAberta(true)}
              className="shrink-0 w-full bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 hover:from-rose-600 hover:via-orange-600 hover:to-amber-600 text-white rounded-2xl border-b-4 border-rose-700 active:border-b-0 active:translate-y-0.5 px-4 py-2.5 shadow-md flex items-center justify-between gap-3 cursor-pointer transition"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-2xl shrink-0">🏎️</span>
                <div className="text-left min-w-0">
                  <p className="font-display font-bold text-sm sm:text-base leading-tight">
                    Correr de Kart!
                  </p>
                  <p className="text-[11px] font-bold text-white/90 truncate">
                    Pista de {estacaoInfo.nome} • Ganhe Moedas e XP!
                  </p>
                </div>
              </div>
              <span className="shrink-0 bg-white/25 backdrop-blur-xs text-white font-display font-bold text-xs px-3 py-1.5 rounded-xl border border-white/30">
                {estado.recordeCorrida && estado.recordeCorrida.melhor_pontuacao > 0
                  ? `🏆 ${estado.recordeCorrida.melhor_pontuacao} pts`
                  : "Jogar ▶"}
              </span>
            </button>

            {/* Highlight River Raid "Voo das Estações" Button */}
            <button
              type="button"
              disabled={ocupado}
              onClick={() => setVooAberto(true)}
              className="shrink-0 w-full bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-500 hover:from-sky-600 hover:via-cyan-600 hover:to-teal-600 text-white rounded-2xl border-b-4 border-sky-700 active:border-b-0 active:translate-y-0.5 px-4 py-2.5 shadow-md flex items-center justify-between gap-3 cursor-pointer transition"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-2xl shrink-0">✈️</span>
                <div className="text-left min-w-0">
                  <p className="font-display font-bold text-sm sm:text-base leading-tight">
                    Voo das Estações!
                  </p>
                  <p className="text-[11px] font-bold text-white/90 truncate">
                    Rio de {estacaoInfo.nome} • Desvie, abasteça e atire!
                  </p>
                </div>
              </div>
              <span className="shrink-0 bg-white/25 backdrop-blur-xs text-white font-display font-bold text-xs px-3 py-1.5 rounded-xl border border-white/30">
                {perfil.recorde_river_raid > 0
                  ? `🏆 ${perfil.recorde_river_raid} pts`
                  : "Voar ▶"}
              </span>
            </button>

            {/* Quick Backpack Special Foods Strip */}
            {comidasDisponiveis.length > 0 && (
              <section className="shrink-0 bg-white/90 backdrop-blur-md rounded-2xl border-2 border-white shadow-[0_6px_18px_rgba(15,23,42,0.05)] p-3">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="font-display font-bold text-xs sm:text-sm text-slate-700 flex items-center gap-1.5">
                    <span>🎒</span>
                    <span>Comidinhas na Mochila</span>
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
                      className="inline-flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 rounded-2xl px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition cursor-pointer disabled:opacity-60"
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
          <div className="space-y-2.5">
            {reacao && (
              <div className="bg-white/95 border-2 border-amber-200 rounded-2xl px-3.5 py-2 shadow-sm text-center">
                <p className="text-xs sm:text-sm font-bold text-slate-700">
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
            />
          </div>
        ) : (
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
        )}
      </div>

      {/* FIXED BOTTOM NAVIGATION BAR (Native App Tab Bar) */}
      <nav
        aria-label="Navegação principal"
        className="shrink-0 relative z-20 w-full bg-white/95 backdrop-blur-md border-t-2 border-white shadow-[0_-8px_24px_rgba(15,23,42,0.08)] pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] px-2"
      >
        <div className="max-w-2xl mx-auto grid grid-cols-5 gap-1">
          <button
            type="button"
            onClick={() => setAbaAtiva("cuidar")}
            className={`min-h-[56px] rounded-2xl py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 font-display font-bold text-[10px] sm:text-xs transition cursor-pointer ${
              abaAtiva === "cuidar"
                ? "bg-sky-500 text-white shadow-md"
                : "text-slate-600 hover:bg-slate-100/80"
            }`}
          >
            <Heart
              className={`w-5 h-5 sm:w-6 sm:h-6 ${abaAtiva === "cuidar" ? "fill-white" : ""}`}
            />
            <span>Meu Pet</span>
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("missoes")}
            className={`relative min-h-[56px] rounded-2xl py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 font-display font-bold text-[10px] sm:text-xs transition cursor-pointer ${
              abaAtiva === "missoes"
                ? "bg-violet-500 text-white shadow-md"
                : "text-slate-600 hover:bg-slate-100/80"
            }`}
          >
            <div className="relative">
              <Target className="w-5 h-5 sm:w-6 sm:h-6" />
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
            onClick={() => setCorridaAberta(true)}
            className="min-h-[56px] rounded-2xl py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 font-display font-bold text-[10px] sm:text-xs text-rose-600 hover:bg-rose-50 transition cursor-pointer"
          >
            <Flag className="w-5 h-5 sm:w-6 sm:h-6" />
            <span>Corrida</span>
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("lojinha")}
            className={`min-h-[56px] rounded-2xl py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 font-display font-bold text-[10px] sm:text-xs transition cursor-pointer ${
              abaAtiva === "lojinha"
                ? "bg-amber-500 text-white shadow-md"
                : "text-slate-600 hover:bg-slate-100/80"
            }`}
          >
            <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
            <span>Lojinha</span>
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("trofeus")}
            className={`relative min-h-[56px] rounded-2xl py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 font-display font-bold text-[10px] sm:text-xs transition cursor-pointer ${
              abaAtiva === "trofeus"
                ? "bg-emerald-500 text-white shadow-md"
                : "text-slate-600 hover:bg-slate-100/80"
            }`}
          >
            <div className="relative">
              <Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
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
