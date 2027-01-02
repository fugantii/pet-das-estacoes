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

// ==========================================
// EFEITOS SONOROS DA CORRIDA DE KART
// ==========================================

let engineOsc: OscillatorNode | null = null;
let engineFilter: BiquadFilterNode | null = null;
let engineGain: GainNode | null = null;

/** Inicia o som retrô suave do motorzinho do kart */
export function iniciarMotorCorrida(): void {
  if (!soundEnabled) {
    pararMotorCorrida();
    return;
  }
  const ctx = getAudioContext();
  if (!ctx) return;

  if (engineOsc && engineGain) {
    return;
  }

  try {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(62, ctx.currentTime);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(210, ctx.currentTime);
    filter.Q.setValueAtTime(1.5, ctx.currentTime);

    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.032, ctx.currentTime + 0.15);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    engineOsc = osc;
    engineFilter = filter;
    engineGain = gain;
  } catch {
    // Ignore audio context errors on restricted browsers
  }
}

/** Atualiza o tom do motor conforme a velocidade e turbo */
export function atualizarMotorCorrida(
  velocidadeNorm: number,
  turboAtivo: boolean
): void {
  if (!soundEnabled) {
    pararMotorCorrida();
    return;
  }
  if (!engineOsc || !engineGain || !engineFilter) {
    iniciarMotorCorrida();
    return;
  }
  const ctx = getAudioContext();
  if (!ctx) return;

  const clamped = Math.max(0, Math.min(1.5, velocidadeNorm));
  const baseFreq = turboAtivo ? 105 + clamped * 68 : 58 + clamped * 58;
  const filterFreq = turboAtivo ? 420 : 180 + clamped * 160;
  const vol = turboAtivo ? 0.042 : 0.025 + clamped * 0.012;

  engineOsc.frequency.setTargetAtTime(baseFreq, ctx.currentTime, 0.06);
  engineFilter.frequency.setTargetAtTime(filterFreq, ctx.currentTime, 0.06);
  engineGain.gain.setTargetAtTime(vol, ctx.currentTime, 0.06);
}

/** Para o som do motor de forma limpa */
export function pararMotorCorrida(): void {
  if (!engineOsc || !engineGain) return;
  try {
    const ctx = getAudioContext();
    if (ctx) {
      engineGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
      const oscToStop = engineOsc;
      setTimeout(() => {
        try {
          oscToStop.stop();
          oscToStop.disconnect();
        } catch {
          // ignore
        }
      }, 90);
    } else {
      engineOsc.stop();
      engineOsc.disconnect();
    }
  } catch {
    // ignore
  }
  engineOsc = null;
  engineFilter = null;
  engineGain = null;
}

/** Som arcade rápido de moedinha coletada na pista */
export function tocarSomMoedaCorrida(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 1046.5, // C6
    type: "square",
    startOffset: 0,
    duration: 0.06,
    volume: 0.065,
  });
  playTone(ctx, {
    freq: 1567.98, // G6
    type: "sine",
    startOffset: 0.055,
    duration: 0.18,
    volume: 0.14,
  });
}

/** Som energético de turbo estilo Mario Kart */
export function tocarSomTurboCorrida(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notas = [
    { freq: 523.25, offset: 0, dur: 0.08 },
    { freq: 659.25, offset: 0.06, dur: 0.08 },
    { freq: 783.99, offset: 0.12, dur: 0.08 },
    { freq: 1046.5, offset: 0.18, dur: 0.16 },
    { freq: 1318.51, offset: 0.28, dur: 0.22 },
  ];

  for (const n of notas) {
    playTone(ctx, {
      freq: n.freq,
      type: "triangle",
      startOffset: n.offset,
      duration: n.dur,
      volume: 0.15,
    });
  }
}

/** Som retrô suave de batida/giro do kart */
export function tocarSomBatidaCorrida(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 240,
    endFreq: 75,
    type: "sawtooth",
    startOffset: 0,
    duration: 0.22,
    volume: 0.12,
  });
  playTone(ctx, {
    freq: 170,
    endFreq: 55,
    type: "triangle",
    startOffset: 0.08,
    duration: 0.24,
    volume: 0.14,
  });
}

/** Som de semáforo de largada (3, 2, 1, JÁ!) */
export function tocarSomLargadaCorrida(ja: boolean): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: ja ? 880 : 440,
    type: "triangle",
    startOffset: 0,
    duration: ja ? 0.32 : 0.15,
    volume: 0.16,
  });
}

/** Som de chegada / comemoração ao fim da corrida */
export function tocarSomChegadaCorrida(novoRecorde: boolean): void {
  if (!soundEnabled) return;
  if (novoRecorde) {
    tocarSomSubirNivel();
    return;
  }
  const ctx = getAudioContext();
  if (!ctx) return;

  const notas = [
    { freq: 523.25, offset: 0, dur: 0.12 },
    { freq: 659.25, offset: 0.11, dur: 0.12 },
    { freq: 783.99, offset: 0.22, dur: 0.25 },
  ];
  for (const n of notas) {
    playTone(ctx, {
      freq: n.freq,
      type: "triangle",
      startOffset: n.offset,
      duration: n.dur,
      volume: 0.15,
    });
  }
}

/** Som alegre de bandeirada ao completar uma etapa do Campeonato */
export function tocarSomBandeiradaEtapa(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notas = [
    { freq: 587.33, offset: 0, dur: 0.09 }, // D5
    { freq: 739.99, offset: 0.08, dur: 0.09 }, // F#5
    { freq: 880.0, offset: 0.16, dur: 0.11 }, // A5
    { freq: 1174.66, offset: 0.27, dur: 0.28 }, // D6
  ];

  for (const n of notas) {
    playTone(ctx, {
      freq: n.freq,
      type: "triangle",
      startOffset: n.offset,
      duration: n.dur,
      volume: 0.16,
    });
  }
}

/** Fanfarra clássica de pódio de videogame ao vencer o Campeonato das 4 Estações */
export function tocarSomFanfarraCampeonato(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  // Classic 8-bit/16-bit podium fanfare: C5-E5-G5-C6, G5-C6!
  const melodia = [
    { freq: 523.25, offset: 0.0, dur: 0.11 }, // C5
    { freq: 659.25, offset: 0.1, dur: 0.11 }, // E5
    { freq: 783.99, offset: 0.2, dur: 0.11 }, // G5
    { freq: 1046.5, offset: 0.31, dur: 0.22 }, // C6
    { freq: 783.99, offset: 0.54, dur: 0.12 }, // G5
    { freq: 880.0, offset: 0.66, dur: 0.12 }, // A5
    { freq: 987.77, offset: 0.78, dur: 0.12 }, // B5
    { freq: 1046.5, offset: 0.91, dur: 0.52 }, // C6 (hold)
  ];

  for (const n of melodia) {
    playTone(ctx, {
      freq: n.freq,
      type: "triangle",
      startOffset: n.offset,
      duration: n.dur,
      volume: 0.18,
    });
    // Harmony octave sparkle
    playTone(ctx, {
      freq: n.freq * 1.5,
      type: "sine",
      startOffset: n.offset,
      duration: n.dur * 0.85,
      volume: 0.055,
    });
  }

  // Final celebratory chord
  const acorde = [523.25, 659.25, 783.99, 1046.5];
  for (const freq of acorde) {
    playTone(ctx, {
      freq,
      type: "sine",
      startOffset: 0.91,
      duration: 0.55,
      volume: 0.07,
    });
  }
}

/** Som mágico de tesouro abrindo para o Baú Diário */
export function tocarSomBauTesouro(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  // Sparkle opening creak + shimmering ascending harp arpeggio
  playTone(ctx, {
    freq: 293.66,
    endFreq: 440,
    type: "triangle",
    startOffset: 0,
    duration: 0.14,
    volume: 0.14,
  });

  const brilho = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98];
  brilho.forEach((freq, idx) => {
    playTone(ctx, {
      freq,
      type: "sine",
      startOffset: 0.12 + idx * 0.065,
      duration: 0.24,
      volume: 0.15,
    });
    playTone(ctx, {
      freq: freq * 2,
      type: "triangle",
      startOffset: 0.14 + idx * 0.065,
      duration: 0.16,
      volume: 0.05,
    });
  });

  // Warm golden chord at the end
  for (const freq of [1046.5, 1318.51, 1567.98]) {
    playTone(ctx, {
      freq,
      type: "sine",
      startOffset: 0.58,
      duration: 0.45,
      volume: 0.08,
    });
  }
}

/** Som especial de conquista secreta desbloqueada */
export function tocarSomConquistaSecreta(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notas = [
    { freq: 587.33, offset: 0.0, dur: 0.1 }, // D5
    { freq: 739.99, offset: 0.09, dur: 0.1 }, // F#5
    { freq: 880.0, offset: 0.18, dur: 0.1 }, // A5
    { freq: 1174.66, offset: 0.28, dur: 0.36 }, // D6
    { freq: 1479.98, offset: 0.34, dur: 0.34 }, // F#6
  ];

  for (const n of notas) {
    playTone(ctx, {
      freq: n.freq,
      type: "triangle",
      startOffset: n.offset,
      duration: n.dur,
      volume: 0.16,
    });
    playTone(ctx, {
      freq: n.freq * 2,
      type: "sine",
      startOffset: n.offset,
      duration: n.dur * 0.7,
      volume: 0.05,
    });
  }
}

// ==========================================
// EFEITOS SONOROS DO VOO DAS ESTAÇÕES (RIVER RAID)
// ==========================================

/** Som retrô suave de tiro de estrelinha */
export function tocarSomTiroEstrelinha(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 920,
    endFreq: 420,
    type: "triangle",
    startOffset: 0,
    duration: 0.09,
    volume: 0.1,
  });
  playTone(ctx, {
    freq: 1240,
    endFreq: 680,
    type: "sine",
    startOffset: 0.01,
    duration: 0.07,
    volume: 0.06,
  });
}

/** Som alegre ao abastecer combustível no tanque GÁS */
export function tocarSomCombustivel(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 440,
    endFreq: 660,
    type: "sine",
    startOffset: 0,
    duration: 0.1,
    volume: 0.13,
  });
  playTone(ctx, {
    freq: 660,
    endFreq: 990,
    type: "triangle",
    startOffset: 0.08,
    duration: 0.14,
    volume: 0.14,
  });
}

/** Som retrô de ponte destruída e passagem de fase */
export function tocarSomPonteDestruida(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  // Gentle retro boom + cheerful phase-clear chime
  playTone(ctx, {
    freq: 210,
    endFreq: 65,
    type: "sawtooth",
    startOffset: 0,
    duration: 0.24,
    volume: 0.11,
  });
  playTone(ctx, {
    freq: 523.25,
    type: "triangle",
    startOffset: 0.14,
    duration: 0.11,
    volume: 0.14,
  });
  playTone(ctx, {
    freq: 659.25,
    type: "triangle",
    startOffset: 0.23,
    duration: 0.11,
    volume: 0.14,
  });
  playTone(ctx, {
    freq: 1046.5,
    type: "triangle",
    startOffset: 0.32,
    duration: 0.24,
    volume: 0.16,
  });
}

/** Alerta sonoro suave de combustível baixo */
export function tocarSomAlertaCombustivel(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 620,
    type: "sine",
    startOffset: 0,
    duration: 0.09,
    volume: 0.09,
  });
  playTone(ctx, {
    freq: 490,
    type: "sine",
    startOffset: 0.11,
    duration: 0.1,
    volume: 0.08,
  });
}

/** Som fofo ao acertar balão, nuvem ou barquinho */
export function tocarSomAlvoAcertado(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 520,
    endFreq: 860,
    type: "triangle",
    startOffset: 0,
    duration: 0.1,
    volume: 0.12,
  });
}

/** Som suave ao perder um coração no voo */
export function tocarSomPerderCoracao(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 330,
    endFreq: 130,
    type: "triangle",
    startOffset: 0,
    duration: 0.22,
    volume: 0.14,
  });
  playTone(ctx, {
    freq: 220,
    endFreq: 95,
    type: "sine",
    startOffset: 0.1,
    duration: 0.24,
    volume: 0.12,
  });
}

/** Som fofo de vassourinha/brilho ao limpar cocozinhos */
export function tocarSomLimpar(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 420,
    endFreq: 880,
    type: "sine",
    startOffset: 0,
    duration: 0.12,
    volume: 0.15,
  });
  playTone(ctx, {
    freq: 660,
    endFreq: 1320,
    type: "triangle",
    startOffset: 0.1,
    duration: 0.16,
    volume: 0.14,
  });
}

/** Som alegre de cura ao dar vitamina */
export function tocarSomVitamina(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notas = [
    { freq: 523.25, offset: 0, dur: 0.1 },
    { freq: 659.25, offset: 0.09, dur: 0.1 },
    { freq: 783.99, offset: 0.18, dur: 0.12 },
    { freq: 1046.5, offset: 0.28, dur: 0.24 },
  ];
  for (const n of notas) {
    playTone(ctx, {
      freq: n.freq,
      type: "sine",
      startOffset: n.offset,
      duration: n.dur,
      volume: 0.15,
    });
  }
}

/** Som fofo de toque/carinho no ovo */
export function tocarSomCarinhoOvo(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 440,
    endFreq: 587,
    type: "sine",
    startOffset: 0,
    duration: 0.1,
    volume: 0.14,
  });
  playTone(ctx, {
    freq: 587,
    endFreq: 740,
    type: "sine",
    startOffset: 0.08,
    duration: 0.12,
    volume: 0.12,
  });
}

/** Som mágico de evolução de fase do Tamagotchi */
export function tocarSomEvolucao(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notas = [
    { freq: 523.25, offset: 0.0, dur: 0.11 },
    { freq: 659.25, offset: 0.1, dur: 0.11 },
    { freq: 783.99, offset: 0.2, dur: 0.11 },
    { freq: 1046.5, offset: 0.3, dur: 0.14 },
    { freq: 1318.51, offset: 0.44, dur: 0.16 },
    { freq: 1567.98, offset: 0.58, dur: 0.42 },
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
      freq: n.freq * 1.5,
      type: "sine",
      startOffset: n.offset,
      duration: n.dur * 0.8,
      volume: 0.06,
    });
  }
}
