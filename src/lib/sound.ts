"use client";

const SOUND_STORAGE_KEY = "pet_estacoes_som_ativo";

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function lerPreferenciaSom(): boolean {
  if (typeof window === "undefined") return true;
  const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
  const ativo = saved === null ? true : saved === "true";
  soundEnabled = ativo;
  return ativo;
}

export function definirSomAtivo(ativo: boolean): void {
  soundEnabled = ativo;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(SOUND_STORAGE_KEY, String(ativo));
  }
}

export function isSomAtivo(): boolean {
  return soundEnabled;
}

function playTone(
  ctx: AudioContext,
  opts: {
    freq: number;
    endFreq?: number;
    type?: OscillatorType;
    startOffset?: number;
    duration?: number;
    volume?: number;
  }
) {
  const now = ctx.currentTime + (opts.startOffset ?? 0);
  const duration = opts.duration ?? 0.14;
  const volume = opts.volume ?? 0.16;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(opts.freq, now);
  if (opts.endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, opts.endFreq),
      now + duration
    );
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Som fofo ao alimentar o bichinho */
export function tocarSomAlimentar(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  // Dois "nham" fofinhos + brilhinho feliz
  playTone(ctx, {
    freq: 380,
    endFreq: 560,
    type: "triangle",
    startOffset: 0,
    duration: 0.1,
    volume: 0.18,
  });
  playTone(ctx, {
    freq: 440,
    endFreq: 660,
    type: "triangle",
    startOffset: 0.13,
    duration: 0.1,
    volume: 0.18,
  });
  playTone(ctx, {
    freq: 660,
    endFreq: 880,
    type: "sine",
    startOffset: 0.27,
    duration: 0.16,
    volume: 0.14,
  });
}

/** Som divertido de bolhas no banho */
export function tocarSomBanho(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const bolhas = [
    { offset: 0, start: 290, end: 720, dur: 0.11 },
    { offset: 0.09, start: 380, end: 880, dur: 0.1 },
    { offset: 0.18, start: 330, end: 790, dur: 0.12 },
    { offset: 0.29, start: 460, end: 1050, dur: 0.11 },
    { offset: 0.4, start: 520, end: 1180, dur: 0.13 },
  ];

  for (const b of bolhas) {
    playTone(ctx, {
      freq: b.start,
      endFreq: b.end,
      type: "sine",
      startOffset: b.offset,
      duration: b.dur,
      volume: 0.15,
    });
  }
}

/** Som alegre ao brincar */
export function tocarSomBrincar(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 440,
    endFreq: 587,
    type: "triangle",
    startOffset: 0,
    duration: 0.11,
    volume: 0.15,
  });
  playTone(ctx, {
    freq: 587,
    endFreq: 784,
    type: "triangle",
    startOffset: 0.11,
    duration: 0.14,
    volume: 0.15,
  });
}

/** Som calmo ao dormir */
export function tocarSomDormir(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 523.25,
    type: "sine",
    startOffset: 0,
    duration: 0.22,
    volume: 0.11,
  });
  playTone(ctx, {
    freq: 440,
    type: "sine",
    startOffset: 0.18,
    duration: 0.24,
    volume: 0.1,
  });
  playTone(ctx, {
    freq: 349.23,
    type: "sine",
    startOffset: 0.38,
    duration: 0.32,
    volume: 0.09,
  });
}

/** Som de moedinha ao concluir missão ou comprar */
export function tocarSomMoeda(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 987.77, // B5
    type: "sine",
    startOffset: 0,
    duration: 0.09,
    volume: 0.16,
  });
  playTone(ctx, {
    freq: 1318.51, // E6
    type: "sine",
    startOffset: 0.085,
    duration: 0.26,
    volume: 0.18,
  });
}

/** Som de comemoração ao subir de nível ou conquistar troféu */
export function tocarSomSubirNivel(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notas = [
    { freq: 523.25, offset: 0, dur: 0.12 }, // C5
    { freq: 659.25, offset: 0.11, dur: 0.12 }, // E5
    { freq: 783.99, offset: 0.22, dur: 0.12 }, // G5
    { freq: 1046.5, offset: 0.34, dur: 0.2 }, // C6
    { freq: 783.99, offset: 0.52, dur: 0.11 }, // G5
    { freq: 1046.5, offset: 0.64, dur: 0.4 }, // C6
  ];

  for (const n of notas) {
    playTone(ctx, {
      freq: n.freq,
      type: "triangle",
      startOffset: n.offset,
      duration: n.dur,
      volume: 0.18,
    });
    playTone(ctx, {
      freq: n.freq * 2,
      type: "sine",
      startOffset: n.offset,
      duration: n.dur * 0.8,
      volume: 0.06,
    });
  }
}

/** Som fofo de clique/equipar acessório */
export function tocarSomEquipar(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 540,
    endFreq: 810,
    type: "sine",
    startOffset: 0,
    duration: 0.11,
    volume: 0.13,
  });
}
