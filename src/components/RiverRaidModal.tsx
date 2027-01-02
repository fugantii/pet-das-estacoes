"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Coins,
  Fuel,
  Heart,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
  ChevronLeft,
  ChevronRight,
  Zap,
} from "lucide-react";
import {
  ESTACOES_CONFIG,
  type CodigoConquistaSecreta,
  type Estacao,
  type ItemInventario,
  type PerfilJogador,
  type ProgressoMissoesMapa,
  type RecordeCorrida,
  type StatusPet,
  type TipoPet,
} from "@/lib/game";
import {
  tocarSomAlertaCombustivel,
  tocarSomAlvoAcertado,
  tocarSomChegadaCorrida,
  tocarSomCombustivel,
  tocarSomPerderCoracao,
  tocarSomPonteDestruida,
  tocarSomTiroEstrelinha,
} from "@/lib/sound";

export interface RiverRaidFinishPayload {
  perfil: PerfilJogador;
  status: StatusPet;
  missoes: ProgressoMissoesMapa;
  inventario: ItemInventario[];
  recordeCorrida: RecordeCorrida;
  novoRecorde: boolean;
  recordeAtual: number;
  xpGanho: number;
  moedasGanhas: number;
  subiuNivel: boolean;
  novasConquistas?: CodigoConquistaSecreta[];
  reacao: string;
}

interface RiverRaidModalProps {
  perfil: PerfilJogador;
  somAtivo: boolean;
  onAlternarSom: () => void;
  onVooFinalizado: (payload: RiverRaidFinishPayload) => void;
  onFechar: () => void;
}

type GamePhase = "pronto" | "jogando" | "salvando" | "resultado";

const CANVAS_W = 440;
const CANVAS_H = 600;
const SLICE_H = 12;
const NUM_SLICES = Math.ceil(CANVAS_H / SLICE_H) + 6;
const BRIDGE_EVERY_SLICES = 125;

interface RiverDecor {
  offset: number; // 0..1 relative inside bank or island
  kind: "tree" | "flower" | "palm" | "snow_pine" | "rock";
  color: string;
  size: number;
}

interface RiverSlice {
  index: number;
  leftBank: number;
  rightBank: number;
  islandLeft: number | null;
  islandRight: number | null;
  isBridge: boolean;
  bridgeIntact: boolean;
  decorLeft: RiverDecor[];
  decorRight: RiverDecor[];
}

type TargetKind = "balao" | "nuvem" | "barquinho" | "iceberg";

interface TargetEntity {
  id: number;
  kind: TargetKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  points: number;
  bobOffset: number;
}

interface FuelTank {
  id: number;
  x: number;
  y: number;
  radius: number;
  pulse: number;
}

interface Bullet {
  x: number;
  y: number;
  vy: number;
  color: string;
  spin: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

interface SeasonPalette {
  waterTop: string;
  waterBottom: string;
  ripple: string;
  bankMain: string;
  bankEdge: string;
  islandMain: string;
  bridgeWood: string;
  bridgeTrim: string;
  decorKinds: RiverDecor["kind"][];
  decorColors: string[];
}

const SEASON_PALETTES: Record<Estacao, SeasonPalette> = {
  primavera: {
    waterTop: "#38bdf8",
    waterBottom: "#0ea5e9",
    ripple: "rgba(224, 242, 254, 0.45)",
    bankMain: "#4ade80",
    bankEdge: "#16a34a",
    islandMain: "#86efac",
    bridgeWood: "#d97706",
    bridgeTrim: "#fef08a",
    decorKinds: ["tree", "flower", "flower"],
    decorColors: ["#f472b6", "#facc15", "#c084fc", "#22c55e"],
  },
  verao: {
    waterTop: "#22d3ee",
    waterBottom: "#0891b2",
    ripple: "rgba(255, 255, 255, 0.45)",
    bankMain: "#fde68a",
    bankEdge: "#f59e0b",
    islandMain: "#fef08a",
    bridgeWood: "#b45309",
    bridgeTrim: "#fed7aa",
    decorKinds: ["palm", "palm", "rock"],
    decorColors: ["#16a34a", "#15803d", "#fb923c"],
  },
  outono: {
    waterTop: "#fbbf24",
    waterBottom: "#d97706",
    ripple: "rgba(254, 243, 199, 0.42)",
    bankMain: "#b45309",
    bankEdge: "#78350f",
    islandMain: "#d97706",
    bridgeWood: "#7c2d12",
    bridgeTrim: "#fde68a",
    decorKinds: ["tree", "tree", "rock"],
    decorColors: ["#f97316", "#ef4444", "#eab308", "#ea580c"],
  },
  inverno: {
    waterTop: "#7dd3fc",
    waterBottom: "#0284c7",
    ripple: "rgba(240, 249, 255, 0.6)",
    bankMain: "#f0f9ff",
    bankEdge: "#bae6fd",
    islandMain: "#e0f2fe",
    bridgeWood: "#64748b",
    bridgeTrim: "#e2e8f0",
    decorKinds: ["snow_pine", "snow_pine", "rock"],
    decorColors: ["#0f766e", "#0ea5e9", "#cbd5e1"],
  },
};

export function RiverRaidModal({
  perfil,
  somAtivo,
  onAlternarSom,
  onVooFinalizado,
  onFechar,
}: RiverRaidModalProps) {
  const estacao = perfil.estacao_atual;
  const estacaoCfg = ESTACOES_CONFIG[estacao];

  const [phase, setPhase] = useState<GamePhase>("pronto");
  const [autoFire, setAutoFire] = useState<boolean>(true);
  const [hud, setHud] = useState({
    score: 0,
    fuel: 100,
    hearts: 3,
    stage: 1,
    bridges: 0,
    targets: 0,
  });
  const [resultData, setResultData] = useState<RiverRaidFinishPayload | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const autoFireRef = useRef<boolean>(true);
  autoFireRef.current = autoFire;

  // Input refs
  const keysRef = useRef<{ left: boolean; right: boolean; fire: boolean }>({
    left: false,
    right: false,
    fire: false,
  });
  const touchTargetXRef = useRef<number | null>(null);

  // Mutable game state for 60fps loop
  const gameRef = useRef<{
    running: boolean;
    playerX: number;
    playerY: number;
    tilt: number;
    invincibleTimer: number;
    fuel: number;
    hearts: number;
    score: number;
    stage: number;
    bridgesDestroyed: number;
    targetsHit: number;
    scrollOffset: number;
    nextSliceIndex: number;
    targetLeftBank: number;
    targetRightBank: number;
    curLeftBank: number;
    curRightBank: number;
    islandPhase: number; // >0 when generating an island
    islandWidth: number;
    slices: RiverSlice[];
    targets: TargetEntity[];
    fuels: FuelTank[];
    bullets: Bullet[];
    particles: Particle[];
    floaters: FloatingText[];
    nextEntityId: number;
    fireCooldown: number;
    fuelAlertCooldown: number;
    propellerAngle: number;
    hudSyncTimer: number;
  } | null>(null);

  const createDecorList = useCallback(
    (palette: SeasonPalette, count: number): RiverDecor[] => {
      const list: RiverDecor[] = [];
      for (let i = 0; i < count; i++) {
        if (Math.random() < 0.38) {
          const kind =
            palette.decorKinds[
              Math.floor(Math.random() * palette.decorKinds.length)
            ];
          const color =
            palette.decorColors[
              Math.floor(Math.random() * palette.decorColors.length)
            ];
          list.push({
            offset: 0.15 + Math.random() * 0.7,
            kind,
            color,
            size: 7 + Math.random() * 6,
          });
        }
      }
      return list;
    },
    []
  );

  const initGameState = useCallback(() => {
    const palette = SEASON_PALETTES[estacao];
    const slices: RiverSlice[] = [];
    let curL = 72;
    let curR = CANVAS_W - 72;

    for (let i = 0; i < NUM_SLICES; i++) {
      slices.push({
        index: i,
        leftBank: curL,
        rightBank: curR,
        islandLeft: null,
        islandRight: null,
        isBridge: false,
        bridgeIntact: false,
        decorLeft: createDecorList(palette, 1),
        decorRight: createDecorList(palette, 1),
      });
    }

    gameRef.current = {
      running: true,
      playerX: CANVAS_W / 2,
      playerY: CANVAS_H - 86,
      tilt: 0,
      invincibleTimer: 1.5,
      fuel: 100,
      hearts: 3,
      score: 0,
      stage: 1,
      bridgesDestroyed: 0,
      targetsHit: 0,
      scrollOffset: 0,
      nextSliceIndex: NUM_SLICES,
      targetLeftBank: 72,
      targetRightBank: CANVAS_W - 72,
      curLeftBank: curL,
      curRightBank: curR,
      islandPhase: 0,
      islandWidth: 0,
      slices,
      targets: [],
      fuels: [],
      bullets: [],
      particles: [],
      floaters: [],
      nextEntityId: 1,
      fireCooldown: 0,
      fuelAlertCooldown: 0,
      propellerAngle: 0,
      hudSyncTimer: 0,
    };

    setHud({
      score: 0,
      fuel: 100,
      hearts: 3,
      stage: 1,
      bridges: 0,
      targets: 0,
    });
  }, [createDecorList, estacao]);

  const finalizarPartida = useCallback(
    async (stats: {
      pontuacao: number;
      faseAlcancada: number;
      pontesDestruidas: number;
      alvosAcertados: number;
    }) => {
      setPhase("salvando");
      setErrorMsg(null);
      try {
        const resp = await fetch("/api/pet/river-raid", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: perfil.id,
            pontuacao: stats.pontuacao,
            faseAlcancada: stats.faseAlcancada,
            pontesDestruidas: stats.pontesDestruidas,
            alvosAcertados: stats.alvosAcertados,
            estacao,
          }),
        });
        const data = await resp.json();
        if (!resp.ok) {
          setErrorMsg(data.error || "Não foi possível salvar o resultado.");
          setPhase("resultado");
          return;
        }
        const payload: RiverRaidFinishPayload = data;
        setResultData(payload);
        setPhase("resultado");
        tocarSomChegadaCorrida(payload.novoRecorde);
        onVooFinalizado(payload);
      } catch {
        setErrorMsg("Erro de conexão ao salvar seu recorde.");
        setPhase("resultado");
      }
    },
    [estacao, onVooFinalizado, perfil.id]
  );

  const startGame = useCallback(() => {
    setResultData(null);
    setErrorMsg(null);
    initGameState();
    setPhase("jogando");
  }, [initGameState]);

  // Keyboard listeners
  useEffect(() => {
    if (phase !== "jogando") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = true;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = true;
      } else if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        keysRef.current.fire = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = false;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = false;
      } else if (e.key === " " || e.code === "Space") {
        keysRef.current.fire = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      keysRef.current = { left: false, right: false, fire: false };
    };
  }, [phase]);

  // Main 60fps Canvas Loop
  useEffect(() => {
    if (phase !== "jogando") {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = SEASON_PALETTES[estacao];
    let lastTime = performance.now();

    const spawnExplosion = (
      x: number,
      y: number,
      colors: string[],
      count = 14
    ) => {
      const g = gameRef.current;
      if (!g) return;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 55 + Math.random() * 140;
        g.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 3 + Math.random() * 4,
        });
      }
    };

    const generateNextSlice = (): RiverSlice => {
      const g = gameRef.current!;
      const idx = g.nextSliceIndex++;
      const modBridge = idx % BRIDGE_EVERY_SLICES;
      const approachingBridge =
        modBridge >= BRIDGE_EVERY_SLICES - 10 || modBridge <= 6;
      const isBridge = modBridge === 0 && idx > 0;

      if (approachingBridge) {
        // Gently narrow to bridge width
        g.targetLeftBank = 118;
        g.targetRightBank = CANVAS_W - 118;
        g.islandPhase = 0;
      } else if (idx % 18 === 0) {
        // Pick new river shape
        const minChannel = 155;
        const maxLeft = CANVAS_W - minChannel - 34;
        const newLeft = 34 + Math.random() * (maxLeft - 34);
        const width =
          minChannel + Math.random() * Math.min(180, CANVAS_W - newLeft - 34 - minChannel);
        g.targetLeftBank = newLeft;
        g.targetRightBank = Math.min(CANVAS_W - 34, newLeft + width);

        // Maybe start an island if river is wide enough
        const riverW = g.targetRightBank - g.targetLeftBank;
        if (
          g.islandPhase === 0 &&
          riverW > 235 &&
          modBridge < BRIDGE_EVERY_SLICES - 26 &&
          Math.random() < 0.45
        ) {
          g.islandPhase = 24;
          g.islandWidth = 44 + Math.random() * 24;
        }
      }

      // Smoothly interpolate current banks toward target
      g.curLeftBank += (g.targetLeftBank - g.curLeftBank) * 0.14;
      g.curRightBank += (g.targetRightBank - g.curRightBank) * 0.14;

      let islandLeft: number | null = null;
      let islandRight: number | null = null;
      if (g.islandPhase > 0) {
        const center = (g.curLeftBank + g.curRightBank) / 2;
        // Bell curve for smooth island tip & tail
        const progress = g.islandPhase / 24;
        const factor = Math.sin(progress * Math.PI);
        const halfW = (g.islandWidth * factor) / 2;
        if (halfW > 8 && g.curRightBank - g.curLeftBank > halfW * 2 + 130) {
          islandLeft = center - halfW;
          islandRight = center + halfW;
        }
        g.islandPhase -= 1;
      }

      // Spawn fuel or targets in the newly created slice (above top of screen)
      const spawnY = -SLICE_H * 2;
      if (!isBridge && modBridge > 5 && modBridge < BRIDGE_EVERY_SLICES - 5) {
        // Pick a safe water x
        let safeX = (g.curLeftBank + g.curRightBank) / 2;
        if (islandLeft !== null && islandRight !== null) {
          const useLeftSide = Math.random() < 0.5;
          safeX = useLeftSide
            ? (g.curLeftBank + islandLeft) / 2
            : (islandRight + g.curRightBank) / 2;
        } else {
          const margin = 32;
          const span = Math.max(20, g.curRightBank - g.curLeftBank - margin * 2);
          safeX = g.curLeftBank + margin + Math.random() * span;
        }

        // Fuel tank every ~24 slices
        if (idx % 24 === 12) {
          g.fuels.push({
            id: g.nextEntityId++,
            x: safeX,
            y: spawnY,
            radius: 16,
            pulse: 0,
          });
        } else if (idx % Math.max(6, 11 - Math.min(4, g.stage - 1)) === 0) {
          // Spawn target
          const roll = Math.random();
          let kind: TargetKind = "balao";
          let color = "#f43f5e";
          let points = 30;
          let vx = (Math.random() - 0.5) * 45;

          if (estacao === "inverno" && roll < 0.28) {
            kind = "iceberg";
            color = "#e0f2fe";
            points = 35;
            vx = 0;
          } else if (roll < 0.55) {
            kind = "balao";
            const colors = ["#f43f5e", "#a855f7", "#ec4899", "#f97316"];
            color = colors[Math.floor(Math.random() * colors.length)];
            points = 30;
          } else if (roll < 0.8) {
            kind = "nuvem";
            color = "#64748b";
            points = 40;
            vx = (Math.random() < 0.5 ? -1 : 1) * (35 + g.stage * 6);
          } else {
            kind = "barquinho";
            color = "#ef4444";
            points = 50;
            vx = (Math.random() < 0.5 ? -1 : 1) * (40 + g.stage * 8);
          }

          g.targets.push({
            id: g.nextEntityId++,
            kind,
            x: safeX,
            y: spawnY,
            vx,
            vy: kind === "barquinho" ? 18 : 0,
            radius: 16,
            color,
            points,
            bobOffset: Math.random() * Math.PI * 2,
          });
        }
      }

      return {
        index: idx,
        leftBank: g.curLeftBank,
        rightBank: g.curRightBank,
        islandLeft,
        islandRight,
        isBridge,
        bridgeIntact: isBridge,
        decorLeft: createDecorList(palette, 1),
        decorRight: createDecorList(palette, 1),
      };
    };

    const loseHeart = (reasonText: string) => {
      const g = gameRef.current;
      if (!g || !g.running) return;

      tocarSomPerderCoracao();
      spawnExplosion(g.playerX, g.playerY, ["#f43f5e", "#fbbf24", "#ffffff"], 18);
      g.hearts -= 1;

      if (g.hearts <= 0) {
        g.running = false;
        setHud({
          score: g.score,
          fuel: Math.max(0, Math.round(g.fuel)),
          hearts: 0,
          stage: g.stage,
          bridges: g.bridgesDestroyed,
          targets: g.targetsHit,
        });
        void finalizarPartida({
          pontuacao: g.score,
          faseAlcancada: g.stage,
          pontesDestruidas: g.bridgesDestroyed,
          alvosAcertados: g.targetsHit,
        });
        return;
      }

      // Respawn safely in the middle of the river at playerY
      const playerSliceIdx = Math.min(
        g.slices.length - 1,
        Math.max(0, Math.floor((g.playerY + g.scrollOffset) / SLICE_H))
      );
      const s = g.slices[playerSliceIdx];
      let safeCenter = (s.leftBank + s.rightBank) / 2;
      if (s.islandLeft !== null && s.islandRight !== null) {
        safeCenter =
          s.islandLeft - s.leftBank > s.rightBank - s.islandRight
            ? (s.leftBank + s.islandLeft) / 2
            : (s.islandRight + s.rightBank) / 2;
      }

      g.playerX = safeCenter;
      g.fuel = Math.max(g.fuel, 85);
      g.invincibleTimer = 2.0; // 2 seconds of invincibility
      g.floaters.push({
        x: g.playerX,
        y: g.playerY - 26,
        text: reasonText,
        color: "#fecdd3",
        life: 1.2,
      });
    };

    const tick = (now: number) => {
      const g = gameRef.current;
      if (!g || !g.running) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Speed increases gently with stage
      const scrollSpeed = 148 + Math.min(90, (g.stage - 1) * 16);
      g.scrollOffset += scrollSpeed * dt;
      g.propellerAngle += dt * 32;

      while (g.scrollOffset >= SLICE_H) {
        g.scrollOffset -= SLICE_H;
        g.slices.pop();
        g.slices.unshift(generateNextSlice());
        g.score += 1;
      }

      // Player steering
      const moveSpeed = 260;
      let moveDir = 0;
      if (touchTargetXRef.current !== null) {
        const diff = touchTargetXRef.current - g.playerX;
        if (Math.abs(diff) > 3) {
          const step = Math.sign(diff) * Math.min(Math.abs(diff), moveSpeed * 1.35 * dt);
          g.playerX += step;
          moveDir = Math.sign(diff);
        }
      } else {
        if (keysRef.current.left) moveDir -= 1;
        if (keysRef.current.right) moveDir += 1;
        g.playerX += moveDir * moveSpeed * dt;
      }
      g.playerX = Math.max(24, Math.min(CANVAS_W - 24, g.playerX));
      g.tilt += (moveDir * 0.25 - g.tilt) * 0.2;

      // Invincibility countdown
      if (g.invincibleTimer > 0) {
        g.invincibleTimer = Math.max(0, g.invincibleTimer - dt);
      }

      // Fuel consumption
      g.fuel -= dt * (4.8 + Math.min(2.2, (g.stage - 1) * 0.35));
      if (g.fuel <= 25 && g.fuel > 0) {
        g.fuelAlertCooldown -= dt;
        if (g.fuelAlertCooldown <= 0) {
          tocarSomAlertaCombustivel();
          g.fuelAlertCooldown = 1.25;
        }
      }
      if (g.fuel <= 0) {
        g.fuel = 0;
        loseHeart("⛽ Sem combustível!");
        if (!g.running) return;
      }

      // Shooting stars
      g.fireCooldown = Math.max(0, g.fireCooldown - dt);
      const wantsFire = keysRef.current.fire || autoFireRef.current;
      if (wantsFire && g.fireCooldown <= 0) {
        const starColors = ["#fef08a", "#38bdf8", "#f472b6", "#a7f3d0"];
        g.bullets.push({
          x: g.playerX,
          y: g.playerY - 22,
          vy: -460,
          color: starColors[Math.floor(Math.random() * starColors.length)],
          spin: 0,
        });
        tocarSomTiroEstrelinha();
        g.fireCooldown = autoFireRef.current ? 0.24 : 0.18;
      }

      // Update bullets & check hits
      for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        b.y += b.vy * dt;
        b.spin += dt * 12;

        if (b.y < -20) {
          g.bullets.splice(i, 1);
          continue;
        }

        let hit = false;

        // Check targets
        for (let j = g.targets.length - 1; j >= 0; j--) {
          const t = g.targets[j];
          const dx = b.x - t.x;
          const dy = b.y - t.y;
          if (dx * dx + dy * dy < (t.radius + 8) * (t.radius + 8)) {
            g.score += t.points;
            g.targetsHit += 1;
            tocarSomAlvoAcertado();
            spawnExplosion(t.x, t.y, [t.color, "#fef08a", "#ffffff"], 12);
            g.floaters.push({
              x: t.x,
              y: t.y,
              text: `+${t.points}`,
              color: "#fef08a",
              life: 0.85,
            });
            g.targets.splice(j, 1);
            hit = true;
            break;
          }
        }

        if (hit) {
          g.bullets.splice(i, 1);
          continue;
        }

        // Check bridges
        for (let sIdx = 0; sIdx < g.slices.length; sIdx++) {
          const s = g.slices[sIdx];
          if (!s.isBridge || !s.bridgeIntact) continue;
          const sliceY = (sIdx - 2) * SLICE_H + g.scrollOffset;
          if (
            Math.abs(b.y - sliceY) < 14 &&
            b.x >= s.leftBank &&
            b.x <= s.rightBank
          ) {
            s.bridgeIntact = false;
            g.bridgesDestroyed += 1;
            g.stage += 1;
            g.score += 100;
            g.fuel = Math.min(100, g.fuel + 22);
            tocarSomPonteDestruida();
            spawnExplosion(
              (s.leftBank + s.rightBank) / 2,
              sliceY,
              ["#fbbf24", "#f97316", "#fef08a", "#38bdf8"],
              24
            );
            g.floaters.push({
              x: (s.leftBank + s.rightBank) / 2,
              y: sliceY - 10,
              text: `🌉 FASE ${g.stage}! +100`,
              color: "#fef08a",
              life: 1.4,
            });
            hit = true;
            break;
          }
        }

        if (hit) {
          g.bullets.splice(i, 1);
        }
      }

      // Update fuels
      for (let i = g.fuels.length - 1; i >= 0; i--) {
        const f = g.fuels[i];
        f.y += scrollSpeed * dt;
        f.pulse += dt * 5;

        const dx = f.x - g.playerX;
        const dy = f.y - g.playerY;
        if (dx * dx + dy * dy < (f.radius + 18) * (f.radius + 18)) {
          g.fuel = Math.min(100, g.fuel + 40);
          g.score += 20;
          tocarSomCombustivel();
          spawnExplosion(f.x, f.y, ["#4ade80", "#fef08a", "#ffffff"], 10);
          g.floaters.push({
            x: f.x,
            y: f.y - 10,
            text: "⛽ +GÁS!",
            color: "#86efac",
            life: 0.9,
          });
          g.fuels.splice(i, 1);
          continue;
        }

        if (f.y > CANVAS_H + 40) {
          g.fuels.splice(i, 1);
        }
      }

      // Update targets & check player collision
      for (let i = g.targets.length - 1; i >= 0; i--) {
        const t = g.targets[i];
        t.y += (scrollSpeed + t.vy) * dt;
        t.x += t.vx * dt;
        t.bobOffset += dt * 4;

        // Bounce targets off banks
        const sliceIdx = Math.min(
          g.slices.length - 1,
          Math.max(0, Math.floor((t.y - g.scrollOffset) / SLICE_H) + 2)
        );
        const s = g.slices[sliceIdx];
        if (s) {
          if (t.x - t.radius < s.leftBank + 6) {
            t.x = s.leftBank + 6 + t.radius;
            t.vx = Math.abs(t.vx);
          } else if (t.x + t.radius > s.rightBank - 6) {
            t.x = s.rightBank - 6 - t.radius;
            t.vx = -Math.abs(t.vx);
          }
          if (
            s.islandLeft !== null &&
            s.islandRight !== null &&
            t.x + t.radius > s.islandLeft &&
            t.x - t.radius < s.islandRight
          ) {
            t.vx = -t.vx;
          }
        }

        if (g.invincibleTimer <= 0) {
          const dx = t.x - g.playerX;
          const dy = t.y - g.playerY;
          if (dx * dx + dy * dy < (t.radius + 14) * (t.radius + 14)) {
            g.targets.splice(i, 1);
            loseHeart("💥 Ops! Cuidado!");
            if (!g.running) return;
            continue;
          }
        }

        if (t.y > CANVAS_H + 40) {
          g.targets.splice(i, 1);
        }
      }

      // Check riverbank / island / intact bridge collision
      if (g.invincibleTimer <= 0) {
        const pSliceIdx = Math.min(
          g.slices.length - 1,
          Math.max(0, Math.floor((g.playerY - g.scrollOffset) / SLICE_H) + 2)
        );
        const ps = g.slices[pSliceIdx];
        if (ps) {
          const hitBank =
            g.playerX - 13 < ps.leftBank || g.playerX + 13 > ps.rightBank;
          const hitIsland =
            ps.islandLeft !== null &&
            ps.islandRight !== null &&
            g.playerX + 10 > ps.islandLeft &&
            g.playerX - 10 < ps.islandRight;
          const hitBridge = ps.isBridge && ps.bridgeIntact;

          if (hitBank || hitIsland || hitBridge) {
            if (hitBridge) {
              ps.bridgeIntact = false;
            }
            loseHeart(hitBridge ? "🌉 Atire na ponte!" : "🌿 Cuidado na margem!");
            if (!g.running) return;
          }
        }
      }

      // Update particles & floaters
      for (let i = g.particles.length - 1; i >= 0; i--) {
        const p = g.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) g.particles.splice(i, 1);
      }
      for (let i = g.floaters.length - 1; i >= 0; i--) {
        const fl = g.floaters[i];
        fl.y -= 36 * dt;
        fl.life -= dt;
        if (fl.life <= 0) g.floaters.splice(i, 1);
      }

      // Sync React HUD ~10x/sec
      g.hudSyncTimer += dt;
      if (g.hudSyncTimer >= 0.1) {
        g.hudSyncTimer = 0;
        setHud({
          score: g.score,
          fuel: Math.max(0, Math.round(g.fuel)),
          hearts: g.hearts,
          stage: g.stage,
          bridges: g.bridgesDestroyed,
          targets: g.targetsHit,
        });
      }

      // ==================== RENDER ====================
      drawScene(ctx, g, palette, perfil.tipo_pet);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [estacao, finalizarPartida, perfil.tipo_pet, phase]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== "jogando") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    touchTargetXRef.current = x;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== "jogando" || touchTargetXRef.current === null) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    touchTargetXRef.current = x;
  };

  const handlePointerUp = () => {
    touchTargetXRef.current = null;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Voo das Estações - River Raid"
    >
      <div className="w-full max-w-md bg-white rounded-3xl border-4 border-sky-200 shadow-2xl overflow-hidden flex flex-col max-h-[96dvh]">
        {/* Top Modal Header */}
        <header className="shrink-0 bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-500 text-white px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xl shrink-0">✈️</span>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base sm:text-lg leading-tight truncate">
                Voo das Estações
              </h2>
              <p className="text-[11px] font-bold text-sky-100 truncate">
                Rio de {estacaoCfg.nome} • Recorde: {perfil.recorde_river_raid} pts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onAlternarSom}
              className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition cursor-pointer"
              title={somAtivo ? "Desativar som" : "Ativar som"}
            >
              {somAtivo ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onFechar}
              className="p-2 rounded-xl bg-white/20 hover:bg-rose-500 transition cursor-pointer"
              title="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* READY SCREEN */}
        {phase === "pronto" && (
          <div className="p-5 sm:p-6 flex flex-col items-center text-center gap-4 overflow-y-auto">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-sky-100 to-cyan-200 border-4 border-sky-300 flex items-center justify-center text-5xl shadow-inner">
              ✈️
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-extrabold mb-2">
                {estacaoCfg.emoji} Rio de {estacaoCfg.nome}
              </span>
              <h3 className="font-display font-bold text-2xl text-slate-800">
                Decole com {perfil.nome_pet}!
              </h3>
              <p className="text-sm text-slate-600 font-semibold mt-1">
                Voe pelo rio desviando das margens e ilhas, passe por cima dos
                balões <strong>GÁS</strong> e atire estrelinhas nos alvos e
                pontes!
              </p>
            </div>

            <div className="w-full grid grid-cols-2 gap-2.5 text-left text-xs font-bold text-slate-700">
              <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3">
                <p className="text-amber-800 font-extrabold mb-0.5">⛽ Combustível</p>
                <p>Passe sobre os tanques GÁS para não ficar sem energia!</p>
              </div>
              <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3">
                <p className="text-rose-800 font-extrabold mb-0.5">🌉 Pontes</p>
                <p>Atire na ponte para abrir caminho e avançar de fase!</p>
              </div>
              <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl p-3">
                <p className="text-sky-800 font-extrabold mb-0.5">📱 No Celular</p>
                <p>Arraste o dedo na tela ou use os botões grandes!</p>
              </div>
              <div className="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3">
                <p className="text-indigo-800 font-extrabold mb-0.5">⌨️ No PC</p>
                <p>Setas ⬅️ ➡️ para pilotar e Espaço para atirar!</p>
              </div>
            </div>

            <label className="w-full flex items-center justify-between bg-slate-50 border-2 border-slate-200 rounded-2xl px-4 py-2.5 cursor-pointer">
              <span className="text-sm font-extrabold text-slate-700 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Tiro Automático de Estrelinhas
              </span>
              <input
                type="checkbox"
                checked={autoFire}
                onChange={(e) => setAutoFire(e.target.checked)}
                className="w-5 h-5 accent-sky-500 cursor-pointer"
              />
            </label>

            <button
              type="button"
              onClick={startGame}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-display font-bold text-lg border-b-4 border-emerald-700 active:border-b-0 active:translate-y-0.5 shadow-lg flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <Play className="w-5 h-5 fill-current" />
              Decolar Agora!
            </button>
          </div>
        )}

        {/* PLAYING SCREEN */}
        {phase === "jogando" && (
          <div className="flex flex-col flex-1 min-h-0 bg-slate-900">
            {/* HUD Bar */}
            <div className="shrink-0 bg-slate-900 text-white px-3 py-2 flex items-center justify-between gap-2 border-b border-slate-800">
              <div className="flex items-center gap-1">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <Heart
                    key={idx}
                    className={`w-4 h-4 sm:w-5 sm:h-5 ${
                      idx < hud.hearts
                        ? "text-rose-500 fill-rose-500"
                        : "text-slate-700"
                    }`}
                  />
                ))}
              </div>

              {/* Fuel Gauge */}
              <div className="flex-1 max-w-[165px]">
                <div className="flex items-center justify-between text-[10px] font-extrabold mb-0.5">
                  <span
                    className={`flex items-center gap-1 ${
                      hud.fuel <= 25
                        ? "text-rose-400 animate-pulse"
                        : "text-amber-300"
                    }`}
                  >
                    <Fuel className="w-3 h-3" />
                    GÁS {hud.fuel}%
                  </span>
                  <span className="text-sky-300">Fase {hud.stage}</span>
                </div>
                <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                  <div
                    className={`h-full transition-all duration-100 rounded-full ${
                      hud.fuel > 50
                        ? "bg-emerald-400"
                        : hud.fuel > 25
                        ? "bg-amber-400"
                        : "bg-rose-500"
                    }`}
                    style={{ width: `${hud.fuel}%` }}
                  />
                </div>
              </div>

              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-400 leading-none">
                  PONTOS
                </p>
                <p className="font-display font-bold text-base text-amber-300 leading-tight">
                  {hud.score}
                </p>
              </div>
            </div>

            {/* Canvas Container */}
            <div className="relative flex-1 min-h-0 flex items-center justify-center bg-slate-950 overflow-hidden">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="h-full w-auto max-w-full aspect-[440/600] touch-none select-none cursor-crosshair"
              />
              {hud.fuel <= 25 && (
                <div className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 bg-rose-600/90 text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-lg animate-bounce">
                  ⛽ Combustível baixo! Pegue GÁS!
                </div>
              )}
            </div>

            {/* Touch / Kid-friendly Bottom Controls */}
            <div className="shrink-0 bg-slate-900 px-3 py-2.5 border-t border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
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
                  className="w-16 h-12 rounded-2xl bg-sky-600 active:bg-sky-500 text-white border-b-4 border-sky-800 active:border-b-0 flex items-center justify-center select-none touch-none cursor-pointer"
                  aria-label="Mover para esquerda"
                >
                  <ChevronLeft className="w-7 h-7" />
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
                  className="w-16 h-12 rounded-2xl bg-sky-600 active:bg-sky-500 text-white border-b-4 border-sky-800 active:border-b-0 flex items-center justify-center select-none touch-none cursor-pointer"
                  aria-label="Mover para direita"
                >
                  <ChevronRight className="w-7 h-7" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setAutoFire((v) => !v)}
                className={`px-2.5 py-2 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                  autoFire
                    ? "bg-amber-500/20 border-amber-400 text-amber-300"
                    : "bg-slate-800 border-slate-700 text-slate-400"
                }`}
              >
                Auto {autoFire ? "ON" : "OFF"}
              </button>

              <button
                type="button"
                onPointerDown={() => {
                  keysRef.current.fire = true;
                }}
                onPointerUp={() => {
                  keysRef.current.fire = false;
                }}
                onPointerLeave={() => {
                  keysRef.current.fire = false;
                }}
                onPointerCancel={() => {
                  keysRef.current.fire = false;
                }}
                className="flex-1 max-w-[130px] h-12 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 active:from-amber-400 active:to-orange-400 text-white font-display font-bold text-sm border-b-4 border-orange-700 active:border-b-0 flex items-center justify-center gap-1.5 select-none touch-none cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-current" />
                Atirar ⭐
              </button>
            </div>
          </div>
        )}

        {/* SAVING SCREEN */}
        {phase === "salvando" && (
          <div className="p-8 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-16 h-16 rounded-full border-4 border-sky-200 border-t-sky-500 animate-spin" />
            <p className="font-display font-bold text-lg text-slate-800">
              Pousando e salvando seu recorde...
            </p>
            <p className="text-xs font-bold text-slate-500">
              Convertendo pontos em Moedas e XP no Neon!
            </p>
          </div>
        )}

        {/* RESULT SCREEN */}
        {phase === "resultado" && (
          <div className="p-5 sm:p-6 flex flex-col items-center text-center gap-4 overflow-y-auto">
            {resultData?.novoRecorde ? (
              <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-950 font-display font-bold text-sm shadow-md animate-bounce">
                <Trophy className="w-4 h-4" />
                NOVO RECORDE!
              </div>
            ) : (
              <div className="w-16 h-16 rounded-3xl bg-sky-100 border-4 border-sky-200 flex items-center justify-center text-4xl">
                ✈️
              </div>
            )}

            <div>
              <h3 className="font-display font-bold text-2xl text-slate-800">
                Voo Concluído!
              </h3>
              <p className="text-sm font-bold text-slate-500">
                {perfil.nome_pet} chegou até a Fase {hud.stage}!
              </p>
            </div>

            <div className="w-full grid grid-cols-3 gap-2">
              <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-2.5">
                <p className="text-[11px] font-bold text-slate-500">Pontos</p>
                <p className="font-display font-bold text-xl text-slate-800">
                  {hud.score}
                </p>
              </div>
              <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-2.5">
                <p className="text-[11px] font-bold text-slate-500">Pontes</p>
                <p className="font-display font-bold text-xl text-sky-600">
                  {hud.bridges}
                </p>
              </div>
              <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-2.5">
                <p className="text-[11px] font-bold text-slate-500">Alvos</p>
                <p className="font-display font-bold text-xl text-rose-500">
                  {hud.targets}
                </p>
              </div>
            </div>

            {resultData && (
              <div className="w-full bg-gradient-to-r from-emerald-50 to-amber-50 border-2 border-emerald-200 rounded-2xl p-3.5 flex items-center justify-around">
                <div className="flex items-center gap-1.5 font-display font-bold text-amber-700 text-lg">
                  <Coins className="w-5 h-5 text-amber-500" />+
                  {resultData.moedasGanhas}
                </div>
                <div className="flex items-center gap-1.5 font-display font-bold text-indigo-700 text-lg">
                  <Sparkles className="w-5 h-5 text-indigo-500" />+
                  {resultData.xpGanho} XP
                </div>
                <div className="flex items-center gap-1.5 font-display font-bold text-rose-600 text-sm">
                  <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
                  +Alegria!
                </div>
              </div>
            )}

            {errorMsg && (
              <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {errorMsg}
              </p>
            )}

            <div className="w-full flex gap-2.5">
              <button
                type="button"
                onClick={startGame}
                className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-600 hover:to-cyan-600 text-white font-display font-bold text-base border-b-4 border-sky-700 active:border-b-0 active:translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Voar de Novo
              </button>
              <button
                type="button"
                onClick={onFechar}
                className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-bold text-base border-b-4 border-slate-300 active:border-b-0 active:translate-y-0.5 cursor-pointer"
              >
                Voltar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==================== CANVAS DRAWING HELPERS ====================

function drawScene(
  ctx: CanvasRenderingContext2D,
  g: {
    playerX: number;
    playerY: number;
    tilt: number;
    invincibleTimer: number;
    scrollOffset: number;
    propellerAngle: number;
    slices: RiverSlice[];
    targets: TargetEntity[];
    fuels: FuelTank[];
    bullets: Bullet[];
    particles: Particle[];
    floaters: FloatingText[];
  },
  palette: SeasonPalette,
  tipoPet: TipoPet
) {
  // 1. River water background
  const waterGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  waterGrad.addColorStop(0, palette.waterTop);
  waterGrad.addColorStop(1, palette.waterBottom);
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle animated water ripples
  ctx.strokeStyle = palette.ripple;
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    const ry = ((i * 68 + g.scrollOffset * 5) % (CANVAS_H + 40)) - 20;
    const rx = 140 + ((i * 53) % 160);
    ctx.beginPath();
    ctx.moveTo(rx - 14, ry);
    ctx.quadraticCurveTo(rx, ry - 4, rx + 14, ry);
    ctx.stroke();
  }

  // 2. Riverbanks, Islands, and Bridges
  for (let i = 0; i < g.slices.length; i++) {
    const s = g.slices[i];
    const y = (i - 2) * SLICE_H + g.scrollOffset;
    const h = SLICE_H + 1.5;

    // Left bank
    ctx.fillStyle = palette.bankMain;
    ctx.fillRect(0, y, s.leftBank, h);
    ctx.fillStyle = palette.bankEdge;
    ctx.fillRect(s.leftBank - 6, y, 6, h);

    // Right bank
    ctx.fillStyle = palette.bankMain;
    ctx.fillRect(s.rightBank, y, CANVAS_W - s.rightBank, h);
    ctx.fillStyle = palette.bankEdge;
    ctx.fillRect(s.rightBank, y, 6, h);

    // Island
    if (s.islandLeft !== null && s.islandRight !== null) {
      const iw = s.islandRight - s.islandLeft;
      ctx.fillStyle = palette.islandMain;
      ctx.fillRect(s.islandLeft, y, iw, h);
      ctx.fillStyle = palette.bankEdge;
      ctx.fillRect(s.islandLeft, y, 4, h);
      ctx.fillRect(s.islandRight - 4, y, 4, h);
    }

    // Bridge
    if (s.isBridge) {
      // Road approaches on banks
      ctx.fillStyle = "#475569";
      ctx.fillRect(0, y - 4, s.leftBank, 18);
      ctx.fillRect(s.rightBank, y - 4, CANVAS_W - s.rightBank, 18);
      ctx.fillStyle = "#fef08a";
      for (let rx = 10; rx < s.leftBank - 10; rx += 22) {
        ctx.fillRect(rx, y + 3, 12, 3);
      }
      for (let rx = s.rightBank + 10; rx < CANVAS_W - 10; rx += 22) {
        ctx.fillRect(rx, y + 3, 12, 3);
      }

      if (s.bridgeIntact) {
        ctx.fillStyle = palette.bridgeWood;
        ctx.fillRect(s.leftBank, y - 6, s.rightBank - s.leftBank, 20);
        ctx.fillStyle = palette.bridgeTrim;
        ctx.fillRect(s.leftBank, y - 6, s.rightBank - s.leftBank, 3);
        ctx.fillRect(s.leftBank, y + 11, s.rightBank - s.leftBank, 3);
        // Target indicator
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc((s.leftBank + s.rightBank) / 2, y + 4, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bank decorations
    for (const d of s.decorLeft) {
      drawDecor(ctx, d.offset * Math.max(20, s.leftBank - 14), y + 4, d);
    }
    for (const d of s.decorRight) {
      const span = Math.max(20, CANVAS_W - s.rightBank - 14);
      drawDecor(ctx, s.rightBank + 10 + d.offset * span, y + 4, d);
    }
  }

  // 3. Fuel Tanks ("GÁS")
  for (const f of g.fuels) {
    const scale = 1 + Math.sin(f.pulse) * 0.06;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(scale, scale);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(2, 4, 15, 19, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tank body
    ctx.fillStyle = "#ef4444";
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-13, -17, 26, 34, 8);
    ctx.fill();
    ctx.stroke();

    // Label
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GÁS", 0, 1);
    ctx.restore();
  }

  // 4. Targets
  for (const t of g.targets) {
    ctx.save();
    ctx.translate(t.x, t.y + Math.sin(t.bobOffset) * 2);

    if (t.kind === "balao") {
      ctx.fillStyle = t.color;
      ctx.beginPath();
      ctx.arc(0, -2, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
      // Basket
      ctx.fillStyle = "#92400e";
      ctx.fillRect(-5, 12, 10, 6);
    } else if (t.kind === "nuvem") {
      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.arc(-7, 2, 9, 0, Math.PI * 2);
      ctx.arc(7, 2, 9, 0, Math.PI * 2);
      ctx.arc(0, -4, 11, 0, Math.PI * 2);
      ctx.fill();
      // Tiny lightning
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(-4, 12);
      ctx.lineTo(1, 12);
      ctx.lineTo(-2, 18);
      ctx.lineTo(5, 9);
      ctx.lineTo(0, 9);
      ctx.closePath();
      ctx.fill();
    } else if (t.kind === "barquinho") {
      ctx.fillStyle = "#78350f";
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(12, 8);
      ctx.lineTo(8, 15);
      ctx.lineTo(-8, 15);
      ctx.lineTo(-12, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = t.color;
      ctx.fillRect(-5, -4, 10, 11);
    } else {
      // Iceberg
      ctx.fillStyle = "#e0f2fe";
      ctx.strokeStyle = "#bae6fd";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.lineTo(14, 4);
      ctx.lineTo(8, 14);
      ctx.lineTo(-10, 13);
      ctx.lineTo(-14, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  // 5. Star Bullets
  for (const b of g.bullets) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.spin);
    ctx.fillStyle = b.color;
    drawStar(ctx, 0, 0, 5, 7, 3.5);
    ctx.fill();
    ctx.restore();
  }

  // 6. Player Cute Plane + Pet Pilot
  const blinkSkip =
    g.invincibleTimer > 0 && Math.floor(g.invincibleTimer * 12) % 2 === 0;
  if (!blinkSkip) {
    drawPlayerPlane(ctx, g.playerX, g.playerY, g.tilt, g.propellerAngle, tipoPet);
  }

  // 7. Particles
  for (const p of g.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 8. Floating Texts
  for (const fl of g.floaters) {
    ctx.globalAlpha = Math.min(1, fl.life * 1.4);
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
    ctx.lineWidth = 3;
    ctx.strokeText(fl.text, fl.x, fl.y);
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, fl.x, fl.y);
  }
  ctx.globalAlpha = 1;
}

function drawDecor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  d: RiverDecor
) {
  ctx.save();
  ctx.translate(x, y);
  if (d.kind === "flower") {
    ctx.fillStyle = d.color;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 4, Math.sin(a) * 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (d.kind === "palm") {
    ctx.strokeStyle = d.color;
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * d.size, Math.sin(a) * d.size);
      ctx.stroke();
    }
  } else if (d.kind === "snow_pine") {
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.arc(0, 0, d.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-2, -2, d.size * 0.45, 0, Math.PI * 2);
    ctx.fill();
  } else if (d.kind === "rock") {
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.arc(0, 0, d.size * 0.65, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Tree
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.arc(0, 0, d.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}

function drawPlayerPlane(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tilt: number,
  propAngle: number,
  tipoPet: TipoPet
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  // Soft shadow
  ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
  ctx.beginPath();
  ctx.ellipse(4, 8, 18, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Main wings
  ctx.fillStyle = "#f43f5e";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-22, -4, 44, 12, 6);
  ctx.fill();
  ctx.stroke();

  // Tail wing
  ctx.fillStyle = "#fb7185";
  ctx.beginPath();
  ctx.roundRect(-10, 14, 20, 7, 3);
  ctx.fill();

  // Fuselage
  ctx.fillStyle = "#fef08a";
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 2, 8, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Spinning propeller
  const propW = 4 + Math.abs(Math.cos(propAngle)) * 11;
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-propW, -19);
  ctx.lineTo(propW, -19);
  ctx.stroke();

  // Pet head in cockpit
  const petColor =
    tipoPet === "cachorrinho"
      ? "#d97706"
      : tipoPet === "gatinho"
      ? "#fb923c"
      : "#10b981";
  ctx.fillStyle = petColor;
  ctx.beginPath();
  ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Cute ears
  ctx.beginPath();
  ctx.arc(-5, -4, 2.8, 0, Math.PI * 2);
  ctx.arc(5, -4, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Pilot goggles
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(-4.5, -2.5, 9, 3.5);

  ctx.restore();
}
