"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Coins,
  Crown,
  Flag,
  Heart,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import {
  ESTACOES_CONFIG,
  getKartCorConfig,
  getPrecoMelhoriaKart,
  KART_CORES_CATALOG,
  KART_MELHORIAS_CATALOG,
  MAX_NIVEL_KART,
  PREMIO_CAMPEONATO_MOEDAS,
  type CodigoAcessorio,
  type CodigoConquistaSecreta,
  type Estacao,
  type ItemInventario,
  type KartCor,
  type KartMelhoriaTipo,
  type PerfilJogador,
  type ProgressoMissoesMapa,
  type RecordeCorrida,
  type StatusPet,
  type TipoPet,
} from "@/lib/game";
import {
  atualizarMotorCorrida,
  iniciarMotorCorrida,
  pararMotorCorrida,
  tocarSomBandeiradaEtapa,
  tocarSomBatidaCorrida,
  tocarSomChegadaCorrida,
  tocarSomEquipar,
  tocarSomFanfarraCampeonato,
  tocarSomLargadaCorrida,
  tocarSomMoeda,
  tocarSomMoedaCorrida,
  tocarSomTurboCorrida,
} from "@/lib/sound";
import { PetSvg } from "./PetSvg";
import { Taca4EstacoesSvg } from "./TrophyRoomPanel";

export interface RaceFinishPayload {
  perfil: PerfilJogador;
  status: StatusPet;
  missoes: ProgressoMissoesMapa;
  inventario: ItemInventario[];
  recordeCorrida: RecordeCorrida;
  novoRecorde: boolean;
  xpGanho: number;
  moedasGanhas: number;
  subiuNivel: boolean;
  novasConquistas?: CodigoConquistaSecreta[];
  reacao: string;
}

interface KartRaceModalProps {
  perfil: PerfilJogador;
  acessoriosEquipados: CodigoAcessorio[];
  recordeAtual: RecordeCorrida;
  somAtivo: boolean;
  modoInicial?: "menu" | "livre" | "campeonato" | "oficina";
  onAlternarSom: () => void;
  onPerfilAtualizado?: (
    perfil: PerfilJogador,
    novasConquistas?: CodigoConquistaSecreta[]
  ) => void;
  onCorridaFinalizada: (payload: RaceFinishPayload) => void;
  onFechar: () => void;
}

type RaceMode = "livre" | "campeonato";

type RacePhase =
  | "pronto"
  | "contagem"
  | "correndo"
  | "intervalo"
  | "salvando"
  | "chegada"
  | "podio"
  | "campeonato_falhou";

interface ChampionshipStageConfig {
  estacao: Estacao;
  goalZ: number;
  baseSpeed: number;
  spawnScale: number;
}

const CHAMPIONSHIP_STAGES: ChampionshipStageConfig[] = [
  { estacao: "primavera", goalZ: 1350, baseSpeed: 34, spawnScale: 1.0 },
  { estacao: "verao", goalZ: 1450, baseSpeed: 38, spawnScale: 0.92 },
  { estacao: "outono", goalZ: 1550, baseSpeed: 42, spawnScale: 0.85 },
  { estacao: "inverno", goalZ: 1650, baseSpeed: 46, spawnScale: 0.78 },
];

const CONFETTI_PIECES = Array.from({ length: 30 }, (_, idx) => ({
  id: idx,
  left: `${(idx * 3.4 + (idx % 3) * 2) % 98}%`,
  delay: `${(idx % 7) * 0.28}s`,
  duration: `${2.2 + (idx % 5) * 0.35}s`,
  color: ["#facc15", "#f43f5e", "#38bdf8", "#4ade80", "#a855f7", "#fb923c"][
    idx % 6
  ],
}));

interface TrackEntity {
  id: number;
  type: "coin" | "turbo" | "rival" | "obstacle";
  lane: number; // -0.78 to +0.78
  worldZ: number;
  variant: number;
  collected: boolean;
}

interface SceneryProp {
  worldZ: number;
  side: -1 | 1;
  offset: number;
  variant: number;
}

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  color: string;
}

interface FloatingPopup {
  text: string;
  color: string;
  ttl: number;
}

interface RaceHudSnapshot {
  hearts: number;
  score: number;
  distance: number;
  coins: number;
  turboCharges: number;
  turboActive: boolean;
  speedKmh: number;
  stageProgress: number;
  stageRemainingMeters: number;
}

const SEASON_THEMES: Record<
  Estacao,
  {
    skyTop: string;
    skyBottom: string;
    horizonColor: string;
    groundLight: string;
    groundDark: string;
    roadLight: string;
    roadDark: string;
    curbLight: string;
    curbDark: string;
    laneColor: string;
    particleColors: string[];
    obstacleLabel: string;
  }
> = {
  primavera: {
    skyTop: "#38bdf8",
    skyBottom: "#bae6fd",
    horizonColor: "#4ade80",
    groundLight: "#4ade80",
    groundDark: "#22c55e",
    roadLight: "#64748b",
    roadDark: "#475569",
    curbLight: "#ffffff",
    curbDark: "#f43f5e",
    laneColor: "#fef08a",
    particleColors: ["#f9a8d4", "#fbcfe8", "#fef08a", "#ffffff"],
    obstacleLabel: "Arbusto Florido",
  },
  verao: {
    skyTop: "#0284c7",
    skyBottom: "#7dd3fc",
    horizonColor: "#fbbf24",
    groundLight: "#fde68a",
    groundDark: "#fcd34d",
    roadLight: "#64748b",
    roadDark: "#475569",
    curbLight: "#ffffff",
    curbDark: "#f97316",
    laneColor: "#ffffff",
    particleColors: ["#fef08a", "#bae6fd", "#ffffff"],
    obstacleLabel: "Bola de Praia",
  },
  outono: {
    skyTop: "#f97316",
    skyBottom: "#fde68a",
    horizonColor: "#d97706",
    groundLight: "#f59e0b",
    groundDark: "#d97706",
    roadLight: "#57534e",
    roadDark: "#44403c",
    curbLight: "#fef3c7",
    curbDark: "#ea580c",
    laneColor: "#fed7aa",
    particleColors: ["#ea580c", "#f59e0b", "#dc2626", "#fbbf24"],
    obstacleLabel: "Poça de Lama",
  },
  inverno: {
    skyTop: "#1e3a8a",
    skyBottom: "#93c5fd",
    horizonColor: "#e0f2fe",
    groundLight: "#f8fafc",
    groundDark: "#e2e8f0",
    roadLight: "#475569",
    roadDark: "#334155",
    curbLight: "#ffffff",
    curbDark: "#38bdf8",
    laneColor: "#e0f2fe",
    particleColors: ["#ffffff", "#e0f2fe", "#bae6fd"],
    obstacleLabel: "Boneco de Neve",
  },
};

function trackCurveAt(worldZ: number): number {
  return (
    Math.sin(worldZ * 0.018) * 0.55 +
    Math.sin(worldZ * 0.041 + 1.3) * 0.35 +
    Math.cos(worldZ * 0.011) * 0.25
  );
}

export function KartRaceModal({
  perfil,
  acessoriosEquipados,
  recordeAtual,
  somAtivo,
  modoInicial = "menu",
  onAlternarSom,
  onPerfilAtualizado,
  onCorridaFinalizada,
  onFechar,
}: KartRaceModalProps) {
  const [oficinaAberta, setOficinaAberta] = useState(
    modoInicial === "oficina"
  );
  const autoStartRef = useRef(false);
  const [salvandoOficina, setSalvandoOficina] = useState(false);
  const [erroOficina, setErroOficina] = useState<string | null>(null);
  const [raceMode, setRaceMode] = useState<RaceMode>("livre");
  const [stageIndex, setStageIndex] = useState<number>(0);

  const estacaoAtiva: Estacao =
    raceMode === "campeonato"
      ? CHAMPIONSHIP_STAGES[stageIndex].estacao
      : perfil.estacao_atual;
  const estacaoCfg = ESTACOES_CONFIG[estacaoAtiva];

  const [phase, setPhase] = useState<RacePhase>("pronto");
  const [countdownText, setCountdownText] = useState<string>("3");
  const [hud, setHud] = useState<RaceHudSnapshot>({
    hearts: 3,
    score: 0,
    distance: 0,
    coins: 0,
    turboCharges: 1,
    turboActive: false,
    speedKmh: 0,
    stageProgress: 0,
    stageRemainingMeters: 0,
  });
  const [finishResult, setFinishResult] = useState<{
    pontuacao: number;
    distancia: number;
    moedasPista: number;
    novoRecorde: boolean;
    xpGanho: number;
    moedasGanhas: number;
    subiuNivel: boolean;
    modo: RaceMode;
    campeonatoVencido: boolean;
    etapaAlcancada: number;
    campeonatosVencidosTotal?: number;
    erro?: string;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const keysRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });
  const touchDragRef = useRef<{ active: boolean; lastX: number }>({
    active: false,
    lastX: 0,
  });

  // Mutable live game state for 60fps loop
  const gameRef = useRef({
    running: false,
    mode: "livre" as RaceMode,
    stageIndex: 0,
    stageGoalZ: 0,
    totalDistance: 0,
    worldZ: 0,
    playerX: 0, // -1 to +1
    steerVel: 0,
    speed: 32,
    hearts: 3,
    stageHeartsLost: 0,
    totalHeartsLost: 0,
    score: 0,
    coins: 0,
    turboCharges: 1,
    turboTimer: 0,
    invincibleTimer: 0,
    spinTimer: 0,
    nextEntityZ: 36,
    nextSceneryZ: 8,
    entityIdCounter: 1,
    entities: [] as TrackEntity[],
    scenery: [] as SceneryProp[],
    particles: [] as AmbientParticle[],
    popup: null as FloatingPopup | null,
    checkpointShown: 0,
    elapsed: 0,
  });

  const finalizarCorrida = useCallback(
    async (
      finalScore: number,
      finalDistance: number,
      finalCoins: number,
      mode: RaceMode,
      campeonatoVencido: boolean,
      etapaAlcancada: number,
      semPerderCoracao = false
    ) => {
      pararMotorCorrida();
      setPhase("salvando");

      const stageEstacao =
        mode === "campeonato"
          ? CHAMPIONSHIP_STAGES[Math.max(0, Math.min(3, etapaAlcancada - 1))]
              .estacao
          : perfil.estacao_atual;

      try {
        const resp = await fetch("/api/pet/race", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: perfil.id,
            pontuacao: finalScore,
            distancia: finalDistance,
            moedasColetadas: finalCoins,
            estacao: stageEstacao,
            modo: mode,
            campeonatoVencido,
            etapaAlcancada,
            semPerderCoracao,
          }),
        });
        const data = await resp.json();

        if (resp.ok && data.perfil) {
          const payload = data as RaceFinishPayload;
          onCorridaFinalizada(payload);
          if (mode === "campeonato" && campeonatoVencido) {
            tocarSomFanfarraCampeonato();
          } else {
            tocarSomChegadaCorrida(payload.novoRecorde);
          }
          setFinishResult({
            pontuacao: finalScore,
            distancia: finalDistance,
            moedasPista: finalCoins,
            novoRecorde: payload.novoRecorde,
            xpGanho: payload.xpGanho,
            moedasGanhas: payload.moedasGanhas,
            subiuNivel: payload.subiuNivel,
            modo: mode,
            campeonatoVencido,
            etapaAlcancada,
            campeonatosVencidosTotal:
              payload.recordeCorrida?.campeonatos_vencidos,
          });
        } else {
          setFinishResult({
            pontuacao: finalScore,
            distancia: finalDistance,
            moedasPista: finalCoins,
            novoRecorde: finalScore > recordeAtual.melhor_pontuacao,
            xpGanho: 0,
            moedasGanhas: 0,
            subiuNivel: false,
            modo: mode,
            campeonatoVencido,
            etapaAlcancada,
            erro: data.error || "Não foi possível salvar no banco.",
          });
        }
      } catch {
        setFinishResult({
          pontuacao: finalScore,
          distancia: finalDistance,
          moedasPista: finalCoins,
          novoRecorde: finalScore > recordeAtual.melhor_pontuacao,
          xpGanho: 0,
          moedasGanhas: 0,
          subiuNivel: false,
          modo: mode,
          campeonatoVencido,
          etapaAlcancada,
          erro: "Sem conexão agora para salvar as recompensas.",
        });
      }

      if (mode === "campeonato") {
        setPhase(campeonatoVencido ? "podio" : "campeonato_falhou");
      } else {
        setPhase("chegada");
      }
    },
    [
      onCorridaFinalizada,
      perfil.estacao_atual,
      perfil.id,
      recordeAtual.melhor_pontuacao,
    ]
  );

  const ativarTurbo = useCallback(() => {
    const g = gameRef.current;
    if (!g.running) return;
    if (g.turboCharges > 0 && g.turboTimer <= 0.2) {
      g.turboCharges -= 1;
      g.turboTimer = 3.5;
      g.invincibleTimer = Math.max(g.invincibleTimer, 3.5);
      g.popup = { text: "⚡ TURBO MÁXIMO!", color: "#facc15", ttl: 1.4 };
      tocarSomTurboCorrida();
    }
  }, []);

  const seedStageEnvironment = useCallback((est: Estacao) => {
    const g = gameRef.current;
    g.scenery = [];
    for (let z = 6; z < 110; z += 9) {
      g.scenery.push(
        {
          worldZ: z,
          side: -1,
          offset: 1.25 + Math.random() * 0.9,
          variant: Math.floor(Math.random() * 3),
        },
        {
          worldZ: z + 4,
          side: 1,
          offset: 1.25 + Math.random() * 0.9,
          variant: Math.floor(Math.random() * 3),
        }
      );
      g.nextSceneryZ = z + 9;
    }

    const theme = SEASON_THEMES[est];
    g.particles = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.08,
      vy: 0.12 + Math.random() * 0.18,
      size: 3 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      color:
        theme.particleColors[
          Math.floor(Math.random() * theme.particleColors.length)
        ],
    }));
  }, []);

  const iniciarLargada = useCallback(
    (mode: RaceMode = "livre") => {
      const g = gameRef.current;
      const firstStage = CHAMPIONSHIP_STAGES[0];
      const estInicial: Estacao =
        mode === "campeonato" ? firstStage.estacao : perfil.estacao_atual;

      setRaceMode(mode);
      setStageIndex(0);

      g.running = false;
      g.mode = mode;
      g.stageIndex = 0;
      g.stageGoalZ = mode === "campeonato" ? firstStage.goalZ : 0;
      g.totalDistance = 0;
      g.worldZ = 0;
      g.playerX = 0;
      g.steerVel = 0;
      g.speed = mode === "campeonato" ? firstStage.baseSpeed : 34;
      g.hearts = 3;
      g.stageHeartsLost = 0;
      g.totalHeartsLost = 0;
      g.score = 0;
      g.coins = 0;
      g.turboCharges = 1;
      g.turboTimer = 0;
      g.invincibleTimer = 0;
      g.spinTimer = 0;
      g.nextEntityZ = 38;
      g.nextSceneryZ = 6;
      g.entities = [];
      g.popup = null;
      g.checkpointShown = 0;
      g.elapsed = 0;

      seedStageEnvironment(estInicial);

      setFinishResult(null);
      setHud({
        hearts: 3,
        score: 0,
        distance: 0,
        coins: 0,
        turboCharges: 1,
        turboActive: false,
        speedKmh: 0,
        stageProgress: 0,
        stageRemainingMeters:
          mode === "campeonato" ? Math.round(firstStage.goalZ * 2.2) : 0,
      });
      setPhase("contagem");
    },
    [perfil.estacao_atual, seedStageEnvironment]
  );

  useEffect(() => {
    if (autoStartRef.current) return;
    if (modoInicial === "livre" || modoInicial === "campeonato") {
      autoStartRef.current = true;
      const t = setTimeout(() => {
        iniciarLargada(modoInicial);
      }, 0);
      return () => clearTimeout(t);
    }
  }, [modoInicial, iniciarLargada]);

  const avancarProximaEtapa = useCallback(() => {
    const g = gameRef.current;
    const nextIdx = Math.min(3, g.stageIndex + 1);
    const nextStage = CHAMPIONSHIP_STAGES[nextIdx];

    setStageIndex(nextIdx);
    g.running = false;
    g.stageIndex = nextIdx;
    g.stageGoalZ = nextStage.goalZ;
    g.worldZ = 0;
    g.playerX = 0;
    g.steerVel = 0;
    g.speed = nextStage.baseSpeed;
    g.hearts = Math.min(3, g.hearts + 1);
    g.stageHeartsLost = 0;
    g.turboCharges = Math.max(1, g.turboCharges);
    g.turboTimer = 0;
    g.invincibleTimer = 0;
    g.spinTimer = 0;
    g.nextEntityZ = 38;
    g.nextSceneryZ = 6;
    g.entities = [];
    g.popup = {
      text: `${ESTACOES_CONFIG[nextStage.estacao].emoji} Etapa ${nextIdx + 1}/4!`,
      color: "#fde047",
      ttl: 1.5,
    };
    g.elapsed = 0;

    seedStageEnvironment(nextStage.estacao);

    setHud({
      hearts: g.hearts,
      score: Math.round(g.score),
      distance: g.totalDistance,
      coins: g.coins,
      turboCharges: g.turboCharges,
      turboActive: false,
      speedKmh: 0,
      stageProgress: 0,
      stageRemainingMeters: Math.round(nextStage.goalZ * 2.2),
    });
    setPhase("contagem");
  }, [seedStageEnvironment]);

  // Countdown timer effect
  useEffect(() => {
    if (phase !== "contagem") return;
    let cancelled = false;

    const seq: Array<{ text: string; ja: boolean; delay: number }> = [
      { text: "3", ja: false, delay: 0 },
      { text: "2", ja: false, delay: 750 },
      { text: "1", ja: false, delay: 1500 },
      { text: "JÁ! 🏁", ja: true, delay: 2250 },
    ];

    const timers: ReturnType<typeof setTimeout>[] = [];

    for (const step of seq) {
      const t = setTimeout(() => {
        if (cancelled) return;
        setCountdownText(step.text);
        tocarSomLargadaCorrida(step.ja);
        if (step.ja) {
          setTimeout(() => {
            if (cancelled) return;
            gameRef.current.running = true;
            iniciarMotorCorrida();
            setPhase("correndo");
          }, 420);
        }
      }, step.delay);
      timers.push(t);
    }

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [phase]);

  // Stop engine sound if muted or unmounted
  useEffect(() => {
    if (!somAtivo) {
      pararMotorCorrida();
    } else if (phase === "correndo") {
      iniciarMotorCorrida();
    }
  }, [somAtivo, phase]);

  useEffect(() => {
    return () => {
      pararMotorCorrida();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Keyboard controls (ArrowLeft / ArrowRight / A / D / Space)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = true;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = true;
      } else if (e.key === " " || e.code === "Space") {
        if (phase === "correndo") {
          e.preventDefault();
          ativarTurbo();
        }
      } else if (e.key === "Escape") {
        pararMotorCorrida();
        onFechar();
      }
    }
    function onKeyUp(e: KeyboardEvent) {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = false;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = false;
      }
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [ativarTurbo, onFechar, phase]);

  // Main 60fps Canvas Loop
  useEffect(() => {
    if (phase !== "correndo" && phase !== "contagem") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastTs = performance.now();
    let hudTick = 0;

    function loop(now: number) {
      if (!canvas || !ctx) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const g = gameRef.current;

      if (g.running) {
        g.elapsed += dt;

        // Timers
        if (g.turboTimer > 0) g.turboTimer = Math.max(0, g.turboTimer - dt);
        if (g.invincibleTimer > 0)
          g.invincibleTimer = Math.max(0, g.invincibleTimer - dt);
        if (g.spinTimer > 0) g.spinTimer = Math.max(0, g.spinTimer - dt);
        if (g.popup) {
          g.popup.ttl -= dt;
          if (g.popup.ttl <= 0) g.popup = null;
        }

        // Progressive speed (kid-friendly start, ramps up smoothly; championship scales slightly per stage)
        const stageCfg = CHAMPIONSHIP_STAGES[g.stageIndex] ?? CHAMPIONSHIP_STAGES[0];
        const bonusMotor = ((perfil.kart_melhorias?.motor ?? 1) - 1) * 1.8;
        const bonusPneus = ((perfil.kart_melhorias?.pneus ?? 1) - 1) * 0.1;
        const baseStartSpeed =
          (g.mode === "campeonato" ? stageCfg.baseSpeed : 34) + bonusMotor * 0.5;
        const baseTargetSpeed = Math.min(
          (g.mode === "campeonato" ? stageCfg.baseSpeed + 26 : 72) + bonusMotor,
          baseStartSpeed + g.elapsed * 0.6
        );
        const targetSpeed =
          g.spinTimer > 0
            ? 14
            : g.turboTimer > 0
            ? baseTargetSpeed * 1.48
            : baseTargetSpeed;

        g.speed += (targetSpeed - g.speed) * Math.min(1, dt * 4.5);

        // Steering
        let steerInput = 0;
        if (keysRef.current.left) steerInput -= 1;
        if (keysRef.current.right) steerInput += 1;
        if (g.spinTimer > 0) steerInput = 0;

        // Gentle centrifugal pull on curves (classic Enduro feel, mild for kids)
        const curvePull = trackCurveAt(g.worldZ) * 0.16 * (g.speed / 50);
        g.steerVel +=
          (steerInput * (2.35 + bonusPneus) - g.steerVel) * Math.min(1, dt * 11);
        g.playerX += (g.steerVel - curvePull) * dt;
        g.playerX = Math.max(-0.92, Math.min(0.92, g.playerX));

        // Advance world
        const dz = g.speed * dt;
        g.worldZ += dz;
        g.score += dz * (g.turboTimer > 0 ? 1.8 : 1.0);

        // Update retro motor sound
        atualizarMotorCorrida((g.speed - 20) / 55, g.turboTimer > 0);

        // Check Championship stage finish line
        if (g.mode === "campeonato" && g.worldZ >= g.stageGoalZ) {
          g.running = false;
          pararMotorCorrida();
          const stageDist = Math.round(g.stageGoalZ * 2.2);
          g.totalDistance += stageDist;
          const finalScore = Math.round(g.score);
          const finalCoins = g.coins;

          if (g.stageIndex < 3) {
            tocarSomBandeiradaEtapa();
            if (g.stageHeartsLost === 0) {
              void fetch("/api/pet/kart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  id: perfil.id,
                  acao: "piloto_intocavel",
                }),
              })
                .then((r) => r.json())
                .then((d) => {
                  if (d.perfil && onPerfilAtualizado) {
                    onPerfilAtualizado(
                      d.perfil,
                      Array.isArray(d.novasConquistas) ? d.novasConquistas : []
                    );
                  }
                })
                .catch(() => {});
            }
            setHud({
              hearts: Math.min(3, g.hearts + 1),
              score: finalScore,
              distance: g.totalDistance,
              coins: finalCoins,
              turboCharges: g.turboCharges,
              turboActive: false,
              speedKmh: 0,
              stageProgress: 100,
              stageRemainingMeters: 0,
            });
            setPhase("intervalo");
          } else {
            void finalizarCorrida(
              finalScore,
              g.totalDistance,
              finalCoins,
              "campeonato",
              true,
              4,
              g.stageHeartsLost === 0 || g.totalHeartsLost === 0
            );
          }
          return;
        }

        // Milestone celebration every 500m (free race)
        const distMeters = g.totalDistance + Math.floor(g.worldZ * 2.2);
        const milestone = Math.floor(distMeters / 500);
        if (g.mode === "livre" && milestone > g.checkpointShown && milestone > 0) {
          g.checkpointShown = milestone;
          g.score += 50;
          g.popup = {
            text: `🏁 ${milestone * 500}m! +50 pts!`,
            color: "#38bdf8",
            ttl: 1.6,
          };
        }

        // Spawn roadside scenery
        while (g.nextSceneryZ < g.worldZ + 120) {
          g.scenery.push(
            {
              worldZ: g.nextSceneryZ,
              side: -1,
              offset: 1.22 + Math.random() * 1.1,
              variant: Math.floor(Math.random() * 3),
            },
            {
              worldZ: g.nextSceneryZ + 4.5,
              side: 1,
              offset: 1.22 + Math.random() * 1.1,
              variant: Math.floor(Math.random() * 3),
            }
          );
          g.nextSceneryZ += 9;
        }
        g.scenery = g.scenery.filter((s) => s.worldZ > g.worldZ - 6);

        // Spawn track entities (coins, turbo, rivals, obstacles)
        // Stop spawning obstacles right before the championship finish line
        const maxEntitySpawnZ =
          g.mode === "campeonato" ? g.stageGoalZ - 18 : Infinity;
        const spawnScale =
          g.mode === "campeonato" ? stageCfg.spawnScale : 1.0;

        while (g.nextEntityZ < Math.min(g.worldZ + 115, maxEntitySpawnZ)) {
          const roll = Math.random();
          const lanes = [-0.62, -0.22, 0.22, 0.62];
          const lane = lanes[Math.floor(Math.random() * lanes.length)];

          if (roll < 0.36) {
            // Coin line (2 or 3 coins)
            const count = Math.random() < 0.5 ? 2 : 3;
            for (let c = 0; c < count; c++) {
              g.entities.push({
                id: g.entityIdCounter++,
                type: "coin",
                lane,
                worldZ: g.nextEntityZ + c * 4.5,
                variant: 0,
                collected: false,
              });
            }
            g.nextEntityZ += 16 * spawnScale;
          } else if (roll < 0.47) {
            // Turbo star/box
            g.entities.push({
              id: g.entityIdCounter++,
              type: "turbo",
              lane,
              worldZ: g.nextEntityZ,
              variant: 0,
              collected: false,
            });
            g.nextEntityZ += 18 * spawnScale;
          } else if (roll < 0.74) {
            // Slow rival kart
            g.entities.push({
              id: g.entityIdCounter++,
              type: "rival",
              lane,
              worldZ: g.nextEntityZ,
              variant: Math.floor(Math.random() * 3),
              collected: false,
            });
            g.nextEntityZ += Math.max(13, (24 - g.elapsed * 0.14) * spawnScale);
          } else {
            // Seasonal obstacle
            g.entities.push({
              id: g.entityIdCounter++,
              type: "obstacle",
              lane,
              worldZ: g.nextEntityZ,
              variant: Math.floor(Math.random() * 2),
              collected: false,
            });
            g.nextEntityZ += Math.max(12, (22 - g.elapsed * 0.12) * spawnScale);
          }
        }

        // Update entities & check collisions
        const playerHitZ = g.worldZ + 3.2;
        for (const ent of g.entities) {
          if (ent.collected) continue;

          if (ent.type === "rival") {
            ent.worldZ += 14 * dt; // Rivals drive slower ahead
          }

          const relZ = ent.worldZ - playerHitZ;
          if (Math.abs(relZ) < 2.2) {
            const hitThreshold = ent.type === "coin" || ent.type === "turbo" ? 0.34 : 0.27;
            if (Math.abs(ent.lane - g.playerX) < hitThreshold) {
              if (ent.type === "coin") {
                ent.collected = true;
                g.coins += 1;
                g.score += 25;
                g.popup = { text: "+1 🪙 +25", color: "#fde047", ttl: 0.9 };
                tocarSomMoedaCorrida();
              } else if (ent.type === "turbo") {
                ent.collected = true;
                g.score += 50;
                if (g.turboTimer <= 0.2) {
                  const bonusTurbo =
                    ((perfil.kart_melhorias?.turbo ?? 1) - 1) * 0.35;
                  g.turboTimer = 3.2 + bonusTurbo;
                  g.invincibleTimer = Math.max(g.invincibleTimer, 3.2 + bonusTurbo);
                  g.popup = {
                    text: "⭐ TURBO ESTRELA!",
                    color: "#facc15",
                    ttl: 1.4,
                  };
                  tocarSomTurboCorrida();
                } else {
                  g.turboCharges = Math.min(2, g.turboCharges + 1);
                  g.popup = {
                    text: "⚡ +1 TURBO GUARDADO!",
                    color: "#38bdf8",
                    ttl: 1.2,
                  };
                  tocarSomMoedaCorrida();
                }
              } else if (g.invincibleTimer <= 0 && g.turboTimer <= 0) {
                ent.collected = true;
                g.hearts -= 1;
                g.stageHeartsLost += 1;
                g.totalHeartsLost += 1;
                g.spinTimer = 0.85;
                g.invincibleTimer = 2.0;
                g.speed = 14;
                g.popup = { text: "💥 AI! -1 ❤️", color: "#fb7185", ttl: 1.2 };
                tocarSomBatidaCorrida();

                if (g.hearts <= 0) {
                  g.running = false;
                  const finalScore = Math.round(g.score);
                  const finalDistance =
                    g.totalDistance + Math.round(g.worldZ * 2.2);
                  const finalCoins = g.coins;
                  const stageProgress =
                    g.mode === "campeonato" && g.stageGoalZ > 0
                      ? Math.min(100, Math.round((g.worldZ / g.stageGoalZ) * 100))
                      : 0;
                  setHud({
                    hearts: 0,
                    score: finalScore,
                    distance: finalDistance,
                    coins: finalCoins,
                    turboCharges: g.turboCharges,
                    turboActive: false,
                    speedKmh: 0,
                    stageProgress,
                    stageRemainingMeters:
                      g.mode === "campeonato"
                        ? Math.max(0, Math.round((g.stageGoalZ - g.worldZ) * 2.2))
                        : 0,
                  });
                  void finalizarCorrida(
                    finalScore,
                    finalDistance,
                    finalCoins,
                    g.mode,
                    false,
                    g.stageIndex + 1
                  );
                  return;
                }
              }
            }
          }
        }

        g.entities = g.entities.filter(
          (ent) => !ent.collected && ent.worldZ > g.worldZ - 4
        );

        // Update ambient particles
        for (const p of g.particles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += dt * 2.2;
          if (p.y > 1.02) {
            p.y = -0.02;
            p.x = Math.random();
          }
          if (p.x < -0.05) p.x = 1.05;
          if (p.x > 1.05) p.x = -0.05;
        }

        // Sync HUD ~12 times/sec to avoid React re-render overhead
        hudTick += dt;
        if (hudTick >= 0.08) {
          hudTick = 0;
          const stageProgress =
            g.mode === "campeonato" && g.stageGoalZ > 0
              ? Math.min(100, Math.round((g.worldZ / g.stageGoalZ) * 100))
              : 0;
          setHud({
            hearts: g.hearts,
            score: Math.round(g.score),
            distance: g.totalDistance + Math.round(g.worldZ * 2.2),
            coins: g.coins,
            turboCharges: g.turboCharges,
            turboActive: g.turboTimer > 0,
            speedKmh: Math.round(g.speed * 2.1),
            stageProgress,
            stageRemainingMeters:
              g.mode === "campeonato"
                ? Math.max(0, Math.round((g.stageGoalZ - g.worldZ) * 2.2))
                : 0,
          });
        }
      }

      // Render frame
      const frameEstacao: Estacao =
        g.mode === "campeonato"
          ? CHAMPIONSHIP_STAGES[g.stageIndex]?.estacao ?? estacaoAtiva
          : estacaoAtiva;

      drawRaceFrame(
        ctx,
        w,
        h,
        frameEstacao,
        perfil.tipo_pet,
        acessoriosEquipados,
        g,
        now / 1000,
        perfil.kart_cor
      );

      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [
    acessoriosEquipados,
    estacaoAtiva,
    finalizarCorrida,
    onPerfilAtualizado,
    perfil.id,
    perfil.kart_cor,
    perfil.kart_melhorias,
    perfil.tipo_pet,
    phase,
  ]);

  async function pintarKart(cor: KartCor) {
    if (salvandoOficina || perfil.kart_cor === cor) return;
    setSalvandoOficina(true);
    setErroOficina(null);
    try {
      const resp = await fetch("/api/pet/kart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: perfil.id, acao: "pintar", cor }),
      });
      const data = await resp.json();
      if (resp.ok && data.perfil) {
        tocarSomEquipar();
        onPerfilAtualizado?.(
          data.perfil,
          Array.isArray(data.novasConquistas) ? data.novasConquistas : []
        );
      } else {
        setErroOficina(data.error || "Não foi possível pintar o kart.");
      }
    } catch {
      setErroOficina("Sem conexão agora.");
    } finally {
      setSalvandoOficina(false);
    }
  }

  async function melhorarKart(tipo: KartMelhoriaTipo) {
    if (salvandoOficina) return;
    setSalvandoOficina(true);
    setErroOficina(null);
    try {
      const resp = await fetch("/api/pet/kart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: perfil.id, acao: "melhorar", tipo }),
      });
      const data = await resp.json();
      if (resp.ok && data.perfil) {
        tocarSomMoeda();
        onPerfilAtualizado?.(
          data.perfil,
          Array.isArray(data.novasConquistas) ? data.novasConquistas : []
        );
      } else {
        setErroOficina(data.error || "Não foi possível melhorar o kart.");
      }
    } catch {
      setErroOficina("Sem conexão agora.");
    } finally {
      setSalvandoOficina(false);
    }
  }

  // Touch drag steering directly on canvas
  function handleCanvasPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    touchDragRef.current = { active: true, lastX: e.clientX };
  }
  function handleCanvasPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!touchDragRef.current.active || !gameRef.current.running) return;
    const dx = e.clientX - touchDragRef.current.lastX;
    touchDragRef.current.lastX = e.clientX;
    const canvas = canvasRef.current;
    const width = canvas ? canvas.clientWidth : 360;
    gameRef.current.playerX = Math.max(
      -0.92,
      Math.min(0.92, gameRef.current.playerX + (dx / width) * 2.3)
    );
  }
  function handleCanvasPointerUp() {
    touchDragRef.current.active = false;
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950 flex flex-col select-none overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Corrida de Kart das Estações"
    >
      {/* Top Race Bar */}
      <div className="shrink-0 bg-slate-900/95 border-b border-white/10 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 flex items-center justify-between gap-2 z-20">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-lg shrink-0">{estacaoCfg.emoji}</span>
          <div className="min-w-0">
            <h2 className="font-display font-bold text-sm sm:text-base text-white truncate leading-tight">
              {raceMode === "campeonato" && phase !== "pronto"
                ? `🏆 Copa 4 Estações • Etapa ${stageIndex + 1}/4 (${estacaoCfg.nome})`
                : `Kart da ${estacaoCfg.nome}`}
            </h2>
            <p className="text-[11px] font-bold text-amber-300 truncate">
              🏆 Recorde: {recordeAtual.melhor_pontuacao} pts ({recordeAtual.melhor_distancia}m)
              {(recordeAtual.campeonatos_vencidos ?? 0) > 0
                ? ` • ${recordeAtual.campeonatos_vencidos}x Campeão`
                : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onAlternarSom}
            aria-label={somAtivo ? "Desligar som" : "Ligar som"}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            {somAtivo ? (
              <Volume2 className="w-4 h-4 text-sky-300" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              pararMotorCorrida();
              onFechar();
            }}
            aria-label="Sair da corrida"
            className="w-9 h-9 rounded-xl bg-rose-500/80 hover:bg-rose-500 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Race Viewport */}
      <div className="relative flex-1 min-h-0 w-full max-w-2xl mx-auto flex flex-col">
        <canvas
          ref={canvasRef}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          className="w-full h-full block touch-none"
        />

        {/* Live HUD Overlay during Countdown & Race */}
        {(phase === "correndo" || phase === "contagem") && (
          <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 flex flex-col gap-2 z-10">
            <div className="flex items-start justify-between gap-2">
              {/* Hearts + Speed */}
              <div className="bg-slate-900/75 backdrop-blur-sm border border-white/20 rounded-2xl px-3 py-1.5 flex items-center gap-2 shadow-lg">
                <div className="flex items-center gap-1">
                  {[0, 1, 2].map((idx) => (
                    <Heart
                      key={idx}
                      className={`w-5 h-5 transition-transform ${
                        idx < hud.hearts
                          ? "text-rose-500 fill-rose-500 scale-100"
                          : "text-slate-600 scale-90"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-extrabold text-sky-300 border-l border-white/15 pl-2">
                  {hud.speedKmh} km/h
                </span>
              </div>

              {/* Score, Distance & Coins */}
              <div className="bg-slate-900/75 backdrop-blur-sm border border-white/20 rounded-2xl px-3 py-1.5 flex items-center gap-3 shadow-lg text-xs sm:text-sm font-display font-bold text-white">
                <span>{hud.distance}m</span>
                <span className="text-amber-300 flex items-center gap-1">
                  <Coins className="w-4 h-4 text-amber-400" />
                  {hud.coins}
                </span>
                <span className="text-emerald-300">{hud.score} pts</span>
              </div>
            </div>

            {/* Championship Stage Progress Bar */}
            {raceMode === "campeonato" && (
              <div className="bg-slate-900/80 backdrop-blur-sm border border-amber-300/40 rounded-2xl px-3 py-1.5 shadow-lg">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-white mb-1">
                  <span className="flex items-center gap-1">
                    <span>{estacaoCfg.emoji}</span>
                    <span>
                      Etapa {stageIndex + 1}/4: {estacaoCfg.nome}
                    </span>
                  </span>
                  <span className="text-amber-300 flex items-center gap-1">
                    <Flag className="w-3 h-3" />
                    <span>
                      {hud.stageRemainingMeters > 0
                        ? `Faltam ${hud.stageRemainingMeters}m`
                        : "Chegada!"}
                    </span>
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-700/90 rounded-full overflow-hidden border border-white/15">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 rounded-full transition-all duration-100"
                    style={{ width: `${Math.max(3, hud.stageProgress)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Countdown Overlay */}
        {phase === "contagem" && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
            <div className="bg-slate-900/70 backdrop-blur-sm border-4 border-amber-300 rounded-3xl px-10 py-6 shadow-2xl animate-bounce">
              <span className="font-display text-5xl sm:text-6xl font-bold text-amber-300 drop-shadow">
                {countdownText}
              </span>
            </div>
          </div>
        )}

        {/* Ready / Start Screen (Mode Selection) */}
        {phase === "pronto" && (
          <div className="absolute inset-0 bg-gradient-to-b from-sky-900/90 via-indigo-950/95 to-slate-950 flex items-center justify-center p-3 sm:p-4 z-20 overflow-y-auto">
            <div className="w-full max-w-md bg-white rounded-[2rem] border-4 border-amber-300 shadow-2xl p-4 sm:p-6 text-center space-y-3.5 my-auto">
              <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-900 font-display font-bold text-xs px-3 py-1 rounded-full border border-amber-300">
                <span>🏎️</span>
                <span>Oficina de Kart • Escolha seu Modo</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-800 leading-tight">
                Corrida de Kart do {perfil.nome_pet}!
              </h3>

              <p className="text-xs sm:text-sm font-bold text-slate-600">
                Desvie dos rivais e obstáculos, pegue moedinhas 🪙 e estrelas de Turbo ⭐!
              </p>

              {/* Two Big Colorful Mode Buttons */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => iniciarLargada("campeonato")}
                  className="w-full bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 hover:from-amber-500 hover:via-yellow-500 hover:to-orange-500 text-amber-950 rounded-2xl border-b-4 border-amber-600 active:border-b-0 active:translate-y-0.5 p-3.5 shadow-lg flex items-center justify-between gap-3 cursor-pointer transition text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-white/80 flex items-center justify-center text-amber-600 shrink-0 shadow-sm">
                      <Trophy className="w-7 h-7 fill-amber-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-base sm:text-lg leading-tight">
                        Campeonato das 4 Estações
                      </p>
                      <p className="text-[11px] sm:text-xs font-extrabold text-amber-900/90">
                        🌸 → ☀️ → 🍂 → ❄️ • +{PREMIO_CAMPEONATO_MOEDAS} Moedas + Taça Especial
                      </p>
                    </div>
                  </div>
                  <Play className="w-6 h-6 fill-amber-950 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => iniciarLargada("livre")}
                  className="w-full bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-500 hover:to-green-600 text-white rounded-2xl border-b-4 border-green-700 active:border-b-0 active:translate-y-0.5 p-3.5 shadow-lg flex items-center justify-between gap-3 cursor-pointer transition text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-white/25 flex items-center justify-center text-2xl shrink-0">
                      {ESTACOES_CONFIG[perfil.estacao_atual].emoji}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-base sm:text-lg leading-tight">
                        Corrida Livre
                      </p>
                      <p className="text-[11px] sm:text-xs font-bold text-white/90">
                        Pista de {ESTACOES_CONFIG[perfil.estacao_atual].nome} • Bata seu recorde!
                      </p>
                    </div>
                  </div>
                  <Play className="w-6 h-6 fill-white shrink-0" />
                </button>
              </div>

              {/* Oficina de Kart Button */}
              <button
                type="button"
                onClick={() => {
                  setErroOficina(null);
                  setOficinaAberta((prev) => !prev);
                }}
                className="w-full bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white rounded-2xl border-b-4 border-indigo-700 active:border-b-0 active:translate-y-0.5 px-4 py-2.5 shadow-md flex items-center justify-between gap-2 cursor-pointer transition"
              >
                <span className="flex items-center gap-2 font-display font-bold text-sm">
                  <Wrench className="w-4 h-4" />
                  <span>Oficina de Kart (Pintura & Melhorias)</span>
                </span>
                <span className="text-xs font-extrabold bg-white/25 px-2.5 py-0.5 rounded-full">
                  {oficinaAberta ? "Fechar" : "Abrir 🔧"}
                </span>
              </button>

              {oficinaAberta && (
                <div className="rounded-2xl bg-slate-50 border-2 border-indigo-200 p-3 space-y-3 text-left">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-sm text-indigo-950">
                      🎨 Pintura do Kart
                    </span>
                    <span className="text-xs font-extrabold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300">
                      🪙 {perfil.moedas} moedas
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {KART_CORES_CATALOG.map((c) => {
                      const ativa = perfil.kart_cor === c.codigo;
                      return (
                        <button
                          key={c.codigo}
                          type="button"
                          disabled={salvandoOficina}
                          onClick={() => void pintarKart(c.codigo)}
                          className={`rounded-xl px-2 py-1.5 border-2 flex items-center gap-1.5 text-[11px] font-extrabold transition cursor-pointer ${
                            ativa
                              ? "bg-white border-indigo-500 text-indigo-900 shadow-xs"
                              : "bg-white/70 border-slate-200 text-slate-600 hover:bg-white"
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0 border"
                            style={{
                              backgroundColor: c.primaria,
                              borderColor: c.borda,
                            }}
                          />
                          <span className="truncate">{c.nome.split(" ")[0]}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2 pt-1 border-t border-slate-200">
                    <p className="font-display font-bold text-sm text-indigo-950">
                      🔧 Melhorias (Nível 1 a 5)
                    </p>
                    {KART_MELHORIAS_CATALOG.map((item) => {
                      const nivelAtual = perfil.kart_melhorias?.[item.tipo] ?? 1;
                      const noMaximo = nivelAtual >= MAX_NIVEL_KART;
                      const preco = getPrecoMelhoriaKart(nivelAtual);
                      return (
                        <div
                          key={item.tipo}
                          className="bg-white rounded-xl border border-slate-200 p-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="font-display font-bold text-xs text-slate-800 flex items-center gap-1">
                              <span>{item.emoji}</span>
                              <span>{item.nome}</span>
                              <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.2 rounded-full font-extrabold">
                                Nv {nivelAtual}/{MAX_NIVEL_KART}
                              </span>
                            </p>
                            <div className="flex gap-1 mt-1">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <span
                                  key={n}
                                  className={`h-1.5 flex-1 rounded-full ${
                                    n <= nivelAtual
                                      ? "bg-indigo-500"
                                      : "bg-slate-200"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>

                          {noMaximo ? (
                            <span className="text-[11px] font-extrabold bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-xl shrink-0">
                              MÁX ⭐
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={salvandoOficina || perfil.moedas < preco}
                              onClick={() => void melhorarKart(item.tipo)}
                              className="bg-amber-400 hover:bg-amber-500 disabled:opacity-50 text-amber-950 font-display font-bold text-xs px-2.5 py-1.5 rounded-xl border-b-2 border-amber-600 shrink-0 cursor-pointer"
                            >
                              +{preco} 🪙
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {erroOficina && (
                    <p className="text-xs font-bold text-rose-600 text-center">
                      {erroOficina}
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 text-left bg-sky-50 border-2 border-sky-100 rounded-2xl p-2.5 text-[11px] sm:text-xs font-bold text-slate-700">
                <div>
                  <p className="text-sky-700 font-extrabold mb-0.5">📱 Celular</p>
                  <p>Botões ◀ ▶ ou arraste o dedo!</p>
                </div>
                <div>
                  <p className="text-sky-700 font-extrabold mb-0.5">💻 Computador</p>
                  <p>Setas ◀ ▶ e Espaço (Turbo)!</p>
                </div>
              </div>

              {(recordeAtual.melhor_pontuacao > 0 ||
                (recordeAtual.campeonatos_vencidos ?? 0) > 0) && (
                <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl py-2 px-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-extrabold text-amber-900">
                  {recordeAtual.melhor_pontuacao > 0 && (
                    <span className="flex items-center gap-1">
                      <Trophy className="w-3.5 h-3.5 text-amber-500" />
                      Recorde: {recordeAtual.melhor_pontuacao} pts
                    </span>
                  )}
                  {(recordeAtual.campeonatos_vencidos ?? 0) > 0 && (
                    <span className="flex items-center gap-1 text-orange-700">
                      <Crown className="w-3.5 h-3.5 text-amber-500" />
                      {recordeAtual.campeonatos_vencidos}x Campeão
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Championship Stage Interval Screen */}
        {phase === "intervalo" && stageIndex < 3 && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 z-20">
            <div className="w-full max-w-md bg-white rounded-[2rem] border-4 border-emerald-300 shadow-2xl p-5 sm:p-6 text-center space-y-4">
              <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 font-display font-bold text-xs px-3 py-1 rounded-full">
                <Flag className="w-4 h-4" />
                <span>Bandeirada de Chegada!</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-800 leading-tight">
                Etapa {stageIndex + 1}/4 Concluída! 🎉
              </h3>

              <p className="text-base font-display font-bold text-sky-700">
                Próxima parada:{" "}
                {ESTACOES_CONFIG[CHAMPIONSHIP_STAGES[stageIndex + 1].estacao].emoji}{" "}
                {ESTACOES_CONFIG[CHAMPIONSHIP_STAGES[stageIndex + 1].estacao].nome}!
              </p>

              <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3 flex items-center justify-center gap-2 text-sm font-extrabold text-rose-700">
                <Heart className="w-5 h-5 fill-rose-500 text-rose-500 animate-pulse" />
                <span>+1 Coração recuperado para a próxima pista!</span>
              </div>

              <div className="flex items-center justify-center gap-4 text-xs font-extrabold text-slate-600">
                <span>🪙 {hud.coins} moedas coletadas</span>
                <span>•</span>
                <span>⭐ {hud.score} pts</span>
              </div>

              <button
                type="button"
                onClick={avancarProximaEtapa}
                className="w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-amber-950 font-display font-bold text-xl py-3.5 rounded-2xl border-b-4 border-orange-700 active:border-b-0 active:translate-y-0.5 shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Próxima Pista</span>
                <ArrowRight className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}

        {/* Saving Spinner */}
        {phase === "salvando" && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-20">
            <div className="bg-white rounded-3xl px-8 py-6 text-center space-y-2 shadow-2xl">
              <div className="text-4xl animate-bounce">🏁</div>
              <p className="font-display font-bold text-lg text-slate-800">
                Calculando troféus e moedas...
              </p>
            </div>
          </div>
        )}

        {/* Finish Screen */}
        {phase === "chegada" && finishResult && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 z-20">
            <div className="w-full max-w-md bg-white rounded-[2rem] border-4 border-amber-300 shadow-2xl p-5 sm:p-6 text-center space-y-4">
              {finishResult.novoRecorde ? (
                <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-400 to-orange-500 text-white font-display font-bold text-sm px-4 py-1 rounded-full shadow animate-bounce">
                  <Trophy className="w-4 h-4" />
                  <span>NOVO RECORDE!</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 bg-sky-100 text-sky-800 font-display font-bold text-xs px-3 py-1 rounded-full">
                  <Flag className="w-4 h-4" />
                  <span>Fim da Corrida!</span>
                </div>
              )}

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-800">
                Mandou bem, {perfil.nome_pet}! 🎉
              </h3>

              <div className="grid grid-cols-3 gap-2">
                <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-2.5">
                  <p className="text-[11px] font-bold text-slate-500">Pontos</p>
                  <p className="font-display font-bold text-lg text-slate-800">
                    {finishResult.pontuacao}
                  </p>
                </div>
                <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-2.5">
                  <p className="text-[11px] font-bold text-slate-500">Distância</p>
                  <p className="font-display font-bold text-lg text-sky-600">
                    {finishResult.distancia}m
                  </p>
                </div>
                <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-2.5">
                  <p className="text-[11px] font-bold text-slate-500">Na Pista</p>
                  <p className="font-display font-bold text-lg text-amber-600">
                    {finishResult.moedasPista} 🪙
                  </p>
                </div>
              </div>

              {finishResult.erro ? (
                <p className="text-xs font-bold text-rose-600 bg-rose-50 rounded-xl p-2">
                  {finishResult.erro}
                </p>
              ) : (
                <div className="bg-gradient-to-r from-amber-50 to-emerald-50 border-2 border-emerald-200 rounded-2xl p-3 space-y-1">
                  <p className="font-display font-bold text-sm text-emerald-900 flex items-center justify-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Recompensas para o {perfil.nome_pet}:</span>
                  </p>
                  <div className="flex items-center justify-center gap-3 font-display font-bold text-base">
                    <span className="text-amber-700">
                      +{finishResult.moedasGanhas} 🪙 Moedas
                    </span>
                    <span className="text-purple-700">
                      +{finishResult.xpGanho} XP
                    </span>
                    <span className="text-pink-600">+22% ❤️ Alegria</span>
                  </div>
                  {finishResult.subiuNivel && (
                    <p className="text-xs font-extrabold text-violet-700 pt-1">
                      🎊 EBA! {perfil.nome_pet} subiu de nível!
                    </p>
                  )}
                </div>
              )}

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => iniciarLargada("livre")}
                  className="flex-1 bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-500 hover:to-green-600 text-white font-display font-bold text-base py-3 rounded-2xl border-b-4 border-green-700 active:border-b-0 active:translate-y-0.5 shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Correr de Novo</span>
                </button>
                <button
                  type="button"
                  onClick={onFechar}
                  className="flex-1 bg-sky-500 hover:bg-sky-600 text-white font-display font-bold text-base py-3 rounded-2xl border-b-4 border-sky-700 active:border-b-0 active:translate-y-0.5 shadow-md cursor-pointer"
                >
                  Voltar ao Pet
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Championship Failed Screen */}
        {phase === "campeonato_falhou" && finishResult && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 z-20">
            <div className="w-full max-w-md bg-white rounded-[2rem] border-4 border-sky-300 shadow-2xl p-5 sm:p-6 text-center space-y-4">
              <div className="inline-flex items-center gap-1.5 bg-sky-100 text-sky-800 font-display font-bold text-xs px-3 py-1 rounded-full">
                <span>🏎️</span>
                <span>Fim da Tentativa</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-800 leading-tight">
                Quase lá! Você chegou até a Etapa {finishResult.etapaAlcancada}/4 💪
              </h3>

              <p className="text-xs sm:text-sm font-bold text-slate-600">
                {perfil.nome_pet} mandou super bem e você ficou com todas as moedas coletadas na pista!
              </p>

              {finishResult.erro ? (
                <p className="text-xs font-bold text-rose-600 bg-rose-50 rounded-xl p-2">
                  {finishResult.erro}
                </p>
              ) : (
                <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 flex items-center justify-center gap-4 font-display font-bold text-base">
                  <span className="text-amber-700">
                    +{finishResult.moedasGanhas} 🪙 Moedas
                  </span>
                  <span className="text-purple-700">
                    +{finishResult.xpGanho} XP
                  </span>
                </div>
              )}

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => iniciarLargada("campeonato")}
                  className="flex-1 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-amber-950 font-display font-bold text-sm sm:text-base py-3 rounded-2xl border-b-4 border-orange-700 active:border-b-0 active:translate-y-0.5 shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Tentar Campeonato de Novo</span>
                </button>
                <button
                  type="button"
                  onClick={onFechar}
                  className="shrink-0 px-4 bg-sky-500 hover:bg-sky-600 text-white font-display font-bold text-sm sm:text-base py-3 rounded-2xl border-b-4 border-sky-700 active:border-b-0 active:translate-y-0.5 shadow-md cursor-pointer"
                >
                  Voltar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Champion Podium Screen with Confetti Rain! */}
        {phase === "podio" && finishResult && (
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/95 via-purple-950/95 to-slate-950/95 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-20 overflow-hidden">
            <style>{`
              @keyframes confettiFall {
                0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
                100% { transform: translateY(520px) rotate(540deg); opacity: 0.25; }
              }
            `}</style>

            {/* Confetti Rain */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {CONFETTI_PIECES.map((c) => (
                <span
                  key={c.id}
                  className="absolute top-0 w-2.5 h-3.5 rounded-xs"
                  style={{
                    left: c.left,
                    backgroundColor: c.color,
                    animation: `confettiFall ${c.duration} linear ${c.delay} infinite`,
                  }}
                />
              ))}
            </div>

            <div className="relative z-10 w-full max-w-md bg-white rounded-[2rem] border-4 border-amber-300 shadow-2xl p-4 sm:p-6 text-center space-y-3">
              <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-400 to-orange-500 text-white font-display font-bold text-xs sm:text-sm px-4 py-1 rounded-full shadow animate-bounce">
                <Crown className="w-4 h-4 fill-white" />
                <span>CAMPEÃO DAS 4 ESTAÇÕES!</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-800 leading-tight">
                Pódio de Campeão, {perfil.nome_jogador}! 🏆
              </h3>

              {/* Pet on Podium holding the Glowing 4 Seasons Cup */}
              <div className="relative flex flex-col items-center pt-1">
                <div className="flex items-end justify-center gap-1">
                  <PetSvg
                    tipo={perfil.tipo_pet}
                    animacao="feliz"
                    acessoriosEquipados={acessoriosEquipados}
                    className="w-28 h-28 sm:w-32 sm:h-32"
                  />
                  <div className="w-20 h-20 sm:w-24 sm:h-24 -ml-4 mb-2 animate-bounce">
                    <Taca4EstacoesSvg conquistada />
                  </div>
                </div>
                <div className="w-44 h-10 bg-gradient-to-b from-amber-300 to-amber-500 rounded-t-2xl border-2 border-amber-600 shadow-inner flex items-center justify-center">
                  <span className="font-display font-bold text-lg text-amber-950">
                    🥇 1º LUGAR
                  </span>
                </div>
              </div>

              {finishResult.erro ? (
                <p className="text-xs font-bold text-rose-600 bg-rose-50 rounded-xl p-2">
                  {finishResult.erro}
                </p>
              ) : (
                <div className="bg-gradient-to-r from-amber-50 via-yellow-50 to-emerald-50 border-2 border-amber-300 rounded-2xl p-3 space-y-1">
                  <p className="font-display font-bold text-xs sm:text-sm text-amber-900 flex items-center justify-center gap-1">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Taça das 4 Estações guardada na Sala de Troféus!</span>
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-display font-bold text-sm sm:text-base">
                    <span className="text-amber-700">
                      +{finishResult.moedasGanhas} 🪙 Moedas
                    </span>
                    <span className="text-purple-700">
                      +{finishResult.xpGanho} XP
                    </span>
                    <span className="text-pink-600">❤️ Alegria 100%</span>
                  </div>
                  {finishResult.subiuNivel && (
                    <p className="text-xs font-extrabold text-violet-700">
                      🎊 EBA! {perfil.nome_pet} subiu de nível!
                    </p>
                  )}
                </div>
              )}

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => iniciarLargada("campeonato")}
                  className="flex-1 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-amber-950 font-display font-bold text-sm sm:text-base py-3 rounded-2xl border-b-4 border-orange-700 active:border-b-0 active:translate-y-0.5 shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Correr de Novo</span>
                </button>
                <button
                  type="button"
                  onClick={onFechar}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold text-sm sm:text-base py-3 rounded-2xl border-b-4 border-emerald-700 active:border-b-0 active:translate-y-0.5 shadow-md cursor-pointer"
                >
                  Voltar ao Pet
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile-friendly Thumb Controls Bar at Bottom */}
      <div className="shrink-0 bg-slate-900/95 border-t border-white/10 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] z-20">
        <div className="max-w-2xl mx-auto grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onPointerDown={() => {
              keysRef.current.left = true;
            }}
            onPointerUp={() => {
              keysRef.current.left = false;
            }}
            onPointerLeave={() => {
              keysRef.current.left = false;
            }}
            onPointerCancel={() => {
              keysRef.current.left = false;
            }}
            aria-label="Virar para a esquerda"
            className="h-16 sm:h-14 rounded-2xl bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-white border-b-4 border-sky-700 active:border-b-0 active:translate-y-0.5 flex items-center justify-center gap-1 font-display font-bold text-base shadow-lg cursor-pointer touch-none"
          >
            <ChevronLeft className="w-8 h-8" />
            <span className="hidden sm:inline">Esquerda</span>
          </button>

          <button
            type="button"
            disabled={hud.turboCharges <= 0 || hud.turboActive || phase !== "correndo"}
            onClick={ativarTurbo}
            className={`h-16 sm:h-14 rounded-2xl font-display font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 border-b-4 active:border-b-0 active:translate-y-0.5 shadow-lg cursor-pointer transition ${
              hud.turboActive
                ? "bg-gradient-to-r from-amber-400 via-pink-500 to-violet-500 text-white border-violet-700 animate-pulse"
                : hud.turboCharges > 0 && phase === "correndo"
                ? "bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-amber-950 border-orange-700"
                : "bg-slate-800 text-slate-500 border-slate-900 opacity-60"
            }`}
          >
            <Zap className="w-5 h-5 fill-current" />
            <span>
              {hud.turboActive
                ? "TURBO!"
                : `TURBO (${hud.turboCharges})`}
            </span>
          </button>

          <button
            type="button"
            onPointerDown={() => {
              keysRef.current.right = true;
            }}
            onPointerUp={() => {
              keysRef.current.right = false;
            }}
            onPointerLeave={() => {
              keysRef.current.right = false;
            }}
            onPointerCancel={() => {
              keysRef.current.right = false;
            }}
            aria-label="Virar para a direita"
            className="h-16 sm:h-14 rounded-2xl bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-white border-b-4 border-sky-700 active:border-b-0 active:translate-y-0.5 flex items-center justify-center gap-1 font-display font-bold text-base shadow-lg cursor-pointer touch-none"
          >
            <span className="hidden sm:inline">Direita</span>
            <ChevronRight className="w-8 h-8" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// CANVAS 60FPS RENDERING HELPERS
// ==========================================

function drawRaceFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  estacao: Estacao,
  tipoPet: TipoPet,
  acessorios: CodigoAcessorio[],
  g: {
    mode: RaceMode;
    stageGoalZ: number;
    worldZ: number;
    playerX: number;
    steerVel: number;
    speed: number;
    turboTimer: number;
    invincibleTimer: number;
    spinTimer: number;
    entities: TrackEntity[];
    scenery: SceneryProp[];
    particles: AmbientParticle[];
    popup: FloatingPopup | null;
  },
  timeSec: number,
  kartCor: KartCor = "vermelho"
) {
  const theme = SEASON_THEMES[estacao];
  const horizonY = h * 0.35;

  // 1. Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0, theme.skyTop);
  skyGrad.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, horizonY + 2);

  // Sun / Clouds / Horizon backdrop
  drawHorizonBackdrop(ctx, w, horizonY, estacao, g.worldZ, timeSec);

  // 2. Pseudo-3D Road Strips (Enduro / Mario Kart perspective)
  const strips = 84;
  const baseCurve = trackCurveAt(g.worldZ);
  let accumCurve = 0;

  // Precompute strip geometry so we can also place entities accurately
  const stripCenters: number[] = new Array(strips);
  const stripHalfWidths: number[] = new Array(strips);
  const stripYs: number[] = new Array(strips + 1);

  for (let i = 0; i <= strips; i++) {
    const t = i / strips;
    // Perspective spacing: thinner strips near horizon, taller near bottom
    stripYs[i] = horizonY + Math.pow(t, 1.35) * (h - horizonY);
  }

  // Compute from bottom (strips - 1) to horizon (0) so curve bends away smoothly
  for (let i = strips - 1; i >= 0; i--) {
    const p = (i + 1) / strips;
    const depth = 1 - p;
    const segCurve = trackCurveAt(g.worldZ + depth * 45) - baseCurve;
    accumCurve += segCurve * (0.6 + depth * 1.4);

    const rw = w * (0.045 + p * 0.44);
    const cx = w * 0.5 + accumCurve * (w * 0.011) - g.playerX * rw * 0.85;

    stripCenters[i] = cx;
    stripHalfWidths[i] = rw;

    const y1 = stripYs[i];
    const y2 = stripYs[i + 1] + 1;
    const zDepth = 1 / Math.max(0.06, p);
    const stripeIndex = Math.floor((g.worldZ + zDepth * 3.8) / 3.2);
    const isAlt = ((stripeIndex % 2) + 2) % 2 === 0;

    // Ground
    ctx.fillStyle = isAlt ? theme.groundLight : theme.groundDark;
    ctx.fillRect(0, y1, w, y2 - y1);

    // Summer ocean on the right side of the coastal road
    if (estacao === "verao") {
      const seaStart = cx + rw * 1.45;
      if (seaStart < w) {
        ctx.fillStyle = isAlt ? "#0ea5e9" : "#0284c7";
        ctx.fillRect(seaStart, y1, w - seaStart, y2 - y1);
        // Foam line
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.fillRect(seaStart, y1, Math.max(3, rw * 0.08), y2 - y1);
      }
    }

    // Rumble curb
    const curbW = rw * 1.13;
    ctx.fillStyle = isAlt ? theme.curbLight : theme.curbDark;
    ctx.fillRect(cx - curbW, y1, curbW * 2, y2 - y1);

    // Road surface
    ctx.fillStyle = isAlt ? theme.roadLight : theme.roadDark;
    ctx.fillRect(cx - rw, y1, rw * 2, y2 - y1);

    // Dashed center line
    if (isAlt) {
      const lw = Math.max(2, rw * 0.045);
      ctx.fillStyle = theme.laneColor;
      ctx.fillRect(cx - lw * 0.5, y1, lw, y2 - y1);
    }
  }

  // Helper to project a worldZ + lane onto screen coordinates
  function projectZ(worldZ: number, lane: number) {
    const relZ = worldZ - g.worldZ;
    if (relZ <= 0.5 || relZ > 115) return null;
    // Map relZ [0.5..115] -> p [1..0.05]
    const p = Math.max(0.04, Math.min(1, 3.8 / (relZ + 3.3)));
    const idx = Math.max(0, Math.min(strips - 1, Math.floor(p * (strips - 1))));
    const sy = stripYs[idx];
    const cx = stripCenters[idx];
    const rw = stripHalfWidths[idx];
    return {
      x: cx + lane * rw,
      y: sy,
      scale: p,
      cx,
      rw,
    };
  }

  // 2.5 Draw Championship Finish Line banner across road
  if (g.mode === "campeonato" && g.stageGoalZ > 0) {
    const finishProj = projectZ(g.stageGoalZ, 0);
    if (finishProj) {
      const { y, cx, rw, scale } = finishProj;
      const lineH = Math.max(4, scale * 14);
      const squares = 10;
      const sqW = (rw * 2) / squares;
      for (let s = 0; s < squares; s++) {
        ctx.fillStyle = s % 2 === 0 ? "#ffffff" : "#0f172a";
        ctx.fillRect(cx - rw + s * sqW, y - lineH * 0.5, sqW + 0.5, lineH);
      }
      // Side checkered flags
      const postH = Math.max(18, scale * 68);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(cx - rw - 4, y - postH, 4, postH);
      ctx.fillRect(cx + rw, y - postH, 4, postH);
    }
  }

  // 3. Draw roadside scenery (far to near)
  const sortedScenery = [...g.scenery].sort((a, b) => b.worldZ - a.worldZ);
  for (const prop of sortedScenery) {
    const proj = projectZ(prop.worldZ, prop.side * prop.offset);
    if (!proj) continue;
    drawSceneryProp(ctx, proj.x, proj.y, proj.scale, estacao, prop.variant);
  }

  // 4. Draw track entities (far to near)
  const sortedEntities = [...g.entities].sort((a, b) => b.worldZ - a.worldZ);
  for (const ent of sortedEntities) {
    if (ent.collected) continue;
    const proj = projectZ(ent.worldZ, ent.lane);
    if (!proj) continue;
    drawTrackEntity(ctx, proj.x, proj.y, proj.scale, ent, estacao, timeSec);
  }

  // 5. Turbo speed lines overlay
  if (g.turboTimer > 0) {
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 + timeSec * 4;
      const r1 = Math.min(w, h) * 0.28;
      const r2 = Math.max(w, h) * 0.68;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + Math.cos(angle) * r1, h * 0.45 + Math.sin(angle) * r1);
      ctx.lineTo(w * 0.5 + Math.cos(angle) * r2, h * 0.45 + Math.sin(angle) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Player Pet + Kart at bottom center
  const kartX = w * 0.5 + g.playerX * 16; // Slight visual shift on top of road shift
  const kartY = h * 0.84;
  drawPlayerPetKart(
    ctx,
    kartX,
    kartY,
    Math.min(w, h) * 0.0022 + 0.72,
    tipoPet,
    acessorios,
    g.steerVel,
    g.turboTimer > 0,
    g.invincibleTimer > 0,
    g.spinTimer,
    timeSec,
    kartCor
  );

  // 7. Ambient seasonal particles (petals, leaves, snow)
  for (const p of g.particles) {
    ctx.save();
    ctx.translate(p.x * w, p.y * h);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (estacao === "inverno") {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 8. Floating feedback popup
  if (g.popup) {
    ctx.save();
    ctx.font = "bold 22px Fredoka, Nunito, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
    ctx.strokeText(g.popup.text, w * 0.5, h * 0.55);
    ctx.fillStyle = g.popup.color;
    ctx.fillText(g.popup.text, w * 0.5, h * 0.55);
    ctx.restore();
  }
}

function drawHorizonBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  horizonY: number,
  estacao: Estacao,
  worldZ: number,
  timeSec: number
) {
  // Sun
  const sunX = estacao === "verao" ? w * 0.78 : w * 0.22;
  const sunY = horizonY * 0.34;
  ctx.save();
  ctx.fillStyle = estacao === "outono" ? "#fb923c" : "#fde047";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 22 + Math.sin(timeSec * 2) * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(253, 224, 71, 0.25)";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Mountains / Hills along horizon (parallax with curve)
  const shift = -(trackCurveAt(worldZ) * 28);
  ctx.save();
  if (estacao === "inverno") {
    ctx.fillStyle = "#cbd5e1";
    for (let i = -1; i < 6; i++) {
      const mx = i * (w * 0.26) + (shift % (w * 0.26));
      ctx.beginPath();
      ctx.moveTo(mx - 60, horizonY);
      ctx.lineTo(mx + 30, horizonY - 58);
      ctx.lineTo(mx + 120, horizonY);
      ctx.closePath();
      ctx.fill();

      // Snow cap
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(mx + 30, horizonY - 58);
      ctx.lineTo(mx + 10, horizonY - 36);
      ctx.lineTo(mx + 50, horizonY - 36);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#cbd5e1";
    }
  } else {
    ctx.fillStyle =
      estacao === "outono"
        ? "#b45309"
        : estacao === "verao"
        ? "#0ea5e9"
        : "#16a34a";
    for (let i = -1; i < 6; i++) {
      const hx = i * (w * 0.28) + (shift % (w * 0.28));
      ctx.beginPath();
      ctx.arc(hx + 50, horizonY + 8, 55, Math.PI, 0);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSceneryProp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  estacao: Estacao,
  variant: number
) {
  const s = scale * 46;
  if (s < 4) return;
  ctx.save();
  ctx.translate(x, y);

  if (estacao === "primavera") {
    // Tree + colorful flowers
    ctx.fillStyle = "#78350f";
    ctx.fillRect(-s * 0.1, -s * 0.65, s * 0.2, s * 0.65);
    ctx.fillStyle = variant === 0 ? "#22c55e" : "#4ade80";
    ctx.beginPath();
    ctx.arc(0, -s * 0.85, s * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = variant === 1 ? "#f472b6" : "#fb7185";
    ctx.beginPath();
    ctx.arc(-s * 0.15, -s * 0.9, s * 0.1, 0, Math.PI * 2);
    ctx.arc(s * 0.18, -s * 0.78, s * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else if (estacao === "verao") {
    // Palm tree
    ctx.fillStyle = "#92400e";
    ctx.fillRect(-s * 0.08, -s * 1.0, s * 0.16, s * 1.0);
    ctx.fillStyle = "#16a34a";
    for (let a = 0; a < 4; a++) {
      ctx.save();
      ctx.translate(0, -s * 1.0);
      ctx.rotate(-0.9 + a * 0.6);
      ctx.beginPath();
      ctx.ellipse(s * 0.28, 0, s * 0.3, s * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (estacao === "outono") {
    // Orange / red autumn tree
    ctx.fillStyle = "#7c2d12";
    ctx.fillRect(-s * 0.1, -s * 0.65, s * 0.2, s * 0.65);
    ctx.fillStyle =
      variant === 0 ? "#ea580c" : variant === 1 ? "#f59e0b" : "#dc2626";
    ctx.beginPath();
    ctx.arc(0, -s * 0.88, s * 0.44, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Snowy pine tree
    ctx.fillStyle = "#1e3a8a";
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.25);
    ctx.lineTo(-s * 0.42, -s * 0.15);
    ctx.lineTo(s * 0.42, -s * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.25);
    ctx.lineTo(-s * 0.2, -s * 0.72);
    ctx.lineTo(s * 0.2, -s * 0.72);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawTrackEntity(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  ent: TrackEntity,
  estacao: Estacao,
  timeSec: number
) {
  const s = scale * 44;
  if (s < 3) return;
  ctx.save();
  ctx.translate(x, y);

  if (ent.type === "coin") {
    const spinW = Math.max(0.25, Math.abs(Math.cos(timeSec * 5 + ent.id)));
    ctx.fillStyle = "rgba(15,23,42,0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.24, s * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#ca8a04";
    ctx.lineWidth = Math.max(1.5, s * 0.06);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.35, s * 0.26 * spinW, s * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (ent.type === "turbo") {
    // Glowing Mario-Kart-style Star / Turbo Box
    const bounce = Math.sin(timeSec * 6 + ent.id) * s * 0.08;
    ctx.fillStyle = "rgba(250, 204, 21, 0.35)";
    ctx.beginPath();
    ctx.arc(0, -s * 0.4 + bounce, s * 0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f59e0b";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(1.5, s * 0.06);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? s * 0.34 : s * 0.16;
      const ang = (i * Math.PI) / 5 - Math.PI / 2 + timeSec * 2;
      const px = Math.cos(ang) * r;
      const py = -s * 0.4 + bounce + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (ent.type === "rival") {
    // Slow rival kart from behind
    const colors = ["#3b82f6", "#a855f7", "#10b981"];
    const bodyColor = colors[ent.variant % colors.length];

    // Shadow
    ctx.fillStyle = "rgba(15,23,42,0.3)";
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.55, s * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wheels
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-s * 0.56, -s * 0.32, s * 0.2, s * 0.3);
    ctx.fillRect(s * 0.36, -s * 0.32, s * 0.2, s * 0.3);

    // Body
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(-s * 0.42, -s * 0.46, s * 0.84, s * 0.36, s * 0.1);
    ctx.fill();

    // Driver helmet
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(0, -s * 0.58, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Seasonal obstacle
    if (estacao === "inverno") {
      // Cute snowman
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = Math.max(1, s * 0.04);
      ctx.beginPath();
      ctx.arc(0, -s * 0.25, s * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -s * 0.62, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.arc(0, -s * 0.62, s * 0.05, 0, Math.PI * 2);
      ctx.fill();
    } else if (estacao === "verao") {
      // Beach ball
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, -s * 0.3, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.3);
      ctx.arc(0, -s * 0.3, s * 0.3, 0, Math.PI * 0.66);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#3b82f6";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.3);
      ctx.arc(0, -s * 0.3, s * 0.3, Math.PI * 1.2, Math.PI * 1.8);
      ctx.closePath();
      ctx.fill();
    } else if (estacao === "outono") {
      // Mud puddle
      ctx.fillStyle = "#78350f";
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.06, s * 0.48, s * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#92400e";
      ctx.beginPath();
      ctx.ellipse(-s * 0.08, -s * 0.08, s * 0.28, s * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Primavera flowering bush
      ctx.fillStyle = "#15803d";
      ctx.beginPath();
      ctx.arc(0, -s * 0.26, s * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f472b6";
      ctx.beginPath();
      ctx.arc(-s * 0.12, -s * 0.32, s * 0.08, 0, Math.PI * 2);
      ctx.arc(s * 0.14, -s * 0.22, s * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawPlayerPetKart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  tipoPet: TipoPet,
  acessorios: CodigoAcessorio[],
  steerVel: number,
  turboAtivo: boolean,
  invencivel: boolean,
  spinTimer: number,
  timeSec: number,
  kartCor: KartCor = "vermelho"
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (invencivel && !turboAtivo && Math.sin(timeSec * 28) < 0) {
    ctx.globalAlpha = 0.42;
  }

  if (spinTimer > 0) {
    ctx.rotate(spinTimer * 18);
  } else {
    ctx.rotate(steerVel * 0.075);
  }

  const bounce = Math.sin(timeSec * 24) * 1.4;
  ctx.translate(0, bounce);

  // Shadow
  ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
  ctx.beginPath();
  ctx.ellipse(0, 22, 48, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Turbo exhaust flames
  if (turboAtivo) {
    const flameLen = 18 + Math.sin(timeSec * 45) * 7;
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(-22, 16);
    ctx.lineTo(-14, 16 + flameLen);
    ctx.lineTo(-6, 16);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(6, 16);
    ctx.lineTo(14, 16 + flameLen);
    ctx.lineTo(22, 16);
    ctx.fill();

    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(-14, 18, 6, 0, Math.PI * 2);
    ctx.arc(14, 18, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rear wheels
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.roundRect(-48, -4, 16, 26, 5);
  ctx.roundRect(32, -4, 16, 26, 5);
  ctx.fill();

  // Kart chassis
  const corCfg = getKartCorConfig(kartCor);
  ctx.fillStyle = corCfg.primaria;
  ctx.strokeStyle = corCfg.borda;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-34, -14, 68, 30, 12);
  ctx.fill();
  ctx.stroke();

  // White racing stripe & spoiler
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(-10, -14, 20, 30);
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.roundRect(-30, -20, 60, 8, 4);
  ctx.fill();

  // Exhaust pipes
  ctx.fillStyle = "#94a3b8";
  ctx.fillRect(-20, 10, 10, 8);
  ctx.fillRect(10, 10, 10, 8);

  // Explorer Cape fluttering behind pet
  if (acessorios.includes("capa_explorador")) {
    const flap = Math.sin(timeSec * 16) * 4;
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(-18, -26);
    ctx.lineTo(18, -26);
    ctx.lineTo(24 + flap, 2);
    ctx.lineTo(-24 + flap, 2);
    ctx.closePath();
    ctx.fill();
  }

  // Pet head & ears (rear / 3/4 view)
  if (tipoPet === "cachorrinho") {
    // Floppy ears
    ctx.fillStyle = "#b45309";
    ctx.beginPath();
    ctx.ellipse(-22, -38, 8, 14, 0.25, 0, Math.PI * 2);
    ctx.ellipse(22, -38, 8, 14, -0.25, 0, Math.PI * 2);
    ctx.fill();
    // Head
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(0, -40, 21, 0, Math.PI * 2);
    ctx.fill();
  } else if (tipoPet === "gatinho") {
    // Pointy ears
    ctx.fillStyle = "#f9a8d4";
    ctx.beginPath();
    ctx.moveTo(-18, -48);
    ctx.lineTo(-24, -68);
    ctx.lineTo(-6, -56);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(18, -48);
    ctx.lineTo(24, -68);
    ctx.lineTo(6, -56);
    ctx.closePath();
    ctx.fill();
    // Head
    ctx.fillStyle = "#fce7f3";
    ctx.beginPath();
    ctx.arc(0, -40, 21, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Dragonzinho wings + horns
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.moveTo(-16, -24);
    ctx.lineTo(-34, -36);
    ctx.lineTo(-20, -14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16, -24);
    ctx.lineTo(34, -36);
    ctx.lineTo(20, -14);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.moveTo(-12, -56);
    ctx.lineTo(-16, -68);
    ctx.lineTo(-5, -58);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, -56);
    ctx.lineTo(16, -68);
    ctx.lineTo(5, -58);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = "#10b981";
    ctx.beginPath();
    ctx.arc(0, -40, 21, 0, Math.PI * 2);
    ctx.fill();
  }

  // Equipped Head / Eye Accessories
  if (acessorios.includes("gorro_cachecol")) {
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(0, -50, 18, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, -69, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (acessorios.includes("coroa_flores")) {
    const flowerColors = ["#f472b6", "#facc15", "#38bdf8", "#fb7185"];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = flowerColors[i];
      ctx.beginPath();
      ctx.arc(-12 + i * 8, -58, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (acessorios.includes("chapeu_palha")) {
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.ellipse(0, -55, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(0, -58, 15, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#3b82f6";
    ctx.fillRect(-15, -59, 30, 4);
  }
  if (acessorios.includes("coroa_campeao")) {
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.moveTo(-13, -56);
    ctx.lineTo(-15, -72);
    ctx.lineTo(-6, -63);
    ctx.lineTo(0, -75);
    ctx.lineTo(6, -63);
    ctx.lineTo(15, -72);
    ctx.lineTo(13, -56);
    ctx.closePath();
    ctx.fill();
  }
  if (acessorios.includes("oculos_sol")) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-22, -46, 5, 4);
    ctx.fillRect(17, -46, 5, 4);
  }

  ctx.restore();
}
