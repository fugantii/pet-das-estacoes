export type TipoPet = "cachorrinho" | "gatinho" | "dragaozinho";
export type Estacao = "primavera" | "verao" | "outono" | "inverno";
export type AcaoPet = "alimentar" | "brincar" | "dormir" | "banho";

export interface PerfilJogador {
  id: string;
  nome_jogador: string;
  nome_pet: string;
  tipo_pet: TipoPet;
  nivel: number;
  xp: number;
  moedas: number;
  estacao_atual: Estacao;
}

export interface StatusPet {
  fome: number;
  energia: number;
  alegria: number;
  higiene: number;
  ultima_atualizacao: string;
}

export interface PetGameState {
  perfil: PerfilJogador;
  status: StatusPet;
}

export const PET_CATALOG: Record<
  TipoPet,
  {
    nome: string;
    descricao: string;
    corCard: string;
    corBorda: string;
    sugestoesNomes: string[];
  }
> = {
  cachorrinho: {
    nome: "Cachorrinho",
    descricao: "Brincalhão, carinhoso e adora correr atrás da bolinha!",
    corCard: "from-amber-100 to-orange-100",
    corBorda: "border-orange-400",
    sugestoesNomes: ["Pipoca", "Paçoca", "Bolinha", "Rex"],
  },
  gatinho: {
    nome: "Gatinho",
    descricao: "Fofinho, curioso e ama tirar sonecas no sol quentinho!",
    corCard: "from-pink-100 to-purple-100",
    corBorda: "border-pink-400",
    sugestoesNomes: ["Mingau", "Fumaça", "Luna", "Mimi"],
  },
  dragaozinho: {
    nome: "Dragãozinho",
    descricao: "Mágico, divertido e solta faíscas coloridas quando ri!",
    corCard: "from-emerald-100 to-teal-100",
    corBorda: "border-emerald-400",
    sugestoesNomes: ["Faísca", "Draco", "Cometa", "Pingo"],
  },
};

export const ESTACOES_CONFIG: Record<
  Estacao,
  {
    nome: string;
    emoji: string;
    gradienteFundo: string;
    gradientePalco: string;
    corBadge: string;
    corChao: string;
    frase: string;
  }
> = {
  primavera: {
    nome: "Primavera",
    emoji: "🌸",
    gradienteFundo: "from-sky-100 via-emerald-50 to-pink-100",
    gradientePalco: "from-sky-200 via-teal-100 to-emerald-200",
    corBadge: "bg-pink-100 text-pink-700 border-pink-300",
    corChao: "from-emerald-400 to-green-500",
    frase: "As flores estão desabrochando!",
  },
  verao: {
    nome: "Verão",
    emoji: "☀️",
    gradienteFundo: "from-amber-100 via-sky-100 to-yellow-100",
    gradientePalco: "from-cyan-200 via-sky-100 to-amber-100",
    corBadge: "bg-amber-100 text-amber-800 border-amber-300",
    corChao: "from-lime-400 to-emerald-500",
    frase: "Dia perfeito de sol e alegria!",
  },
  outono: {
    nome: "Outono",
    emoji: "🍂",
    gradienteFundo: "from-orange-100 via-amber-50 to-rose-100",
    gradientePalco: "from-amber-200 via-orange-100 to-yellow-100",
    corBadge: "bg-orange-100 text-orange-800 border-orange-300",
    corChao: "from-amber-400 to-orange-500",
    frase: "Folhinhas douradas caindo no vento!",
  },
  inverno: {
    nome: "Inverno",
    emoji: "❄️",
    gradienteFundo: "from-indigo-100 via-sky-50 to-cyan-100",
    gradientePalco: "from-indigo-200 via-sky-100 to-cyan-100",
    corBadge: "bg-sky-100 text-sky-800 border-sky-300",
    corChao: "from-sky-200 to-cyan-300",
    frase: "Flocos de neve mágicos no ar!",
  },
};

export function xpParaProximoNivel(nivel: number): number {
  return nivel * 100;
}

export function clampStatus(valor: number): number {
  return Math.max(0, Math.min(100, Math.round(valor)));
}

export function calcularDecaimento(
  status: StatusPet,
  agoraMs: number = Date.now()
): { status: StatusPet; mudou: boolean } {
  const ultimaMs = new Date(status.ultima_atualizacao).getTime();
  if (Number.isNaN(ultimaMs)) {
    return { status, mudou: false };
  }

  const minutosPassados = Math.floor((agoraMs - ultimaMs) / (1000 * 60));
  if (minutosPassados < 10) {
    return { status, mudou: false };
  }

  // Gentle kid-friendly decay: ~1 point every 15-20 minutes, never dropping below 15 automatically
  const quedaFome = Math.floor(minutosPassados / 15);
  const quedaEnergia = Math.floor(minutosPassados / 20);
  const quedaAlegria = Math.floor(minutosPassados / 18);
  const quedaHigiene = Math.floor(minutosPassados / 25);

  if (quedaFome + quedaEnergia + quedaAlegria + quedaHigiene === 0) {
    return { status, mudou: false };
  }

  return {
    mudou: true,
    status: {
      fome: Math.max(15, status.fome - quedaFome),
      energia: Math.max(15, status.energia - quedaEnergia),
      alegria: Math.max(15, status.alegria - quedaAlegria),
      higiene: Math.max(15, status.higiene - quedaHigiene),
      ultima_atualizacao: new Date(agoraMs).toISOString(),
    },
  };
}

export function aplicarAcaoNoEstado(
  perfil: PerfilJogador,
  status: StatusPet,
  acao: AcaoPet
): {
  novoPerfil: PerfilJogador;
  novoStatus: StatusPet;
  reacao: string;
  xpGanho: number;
  moedasGanhas: number;
  subiuNivel: boolean;
} {
  let fome = status.fome;
  let energia = status.energia;
  let alegria = status.alegria;
  let higiene = status.higiene;
  let xpGanho = 0;
  let moedasGanhas = 0;
  let reacao = "";

  const nome = perfil.nome_pet;
  const jogador = perfil.nome_jogador || "Lucas";

  switch (acao) {
    case "alimentar": {
      fome = clampStatus(fome + 28);
      alegria = clampStatus(alegria + 6);
      energia = clampStatus(energia + 4);
      xpGanho = 15;
      moedasGanhas = 5;
      const falas = [
        `Nham nham! Que lanchinho delicioso, ${jogador}!`,
        `Barriguinha cheia e coração feliz!`,
        `Obrigado pela comidinha, ${jogador}! *mastiga feliz*`,
      ];
      reacao = falas[Math.floor(Math.random() * falas.length)];
      break;
    }
    case "brincar": {
      if (energia < 12) {
        alegria = clampStatus(alegria + 8);
        energia = clampStatus(energia - 4);
        xpGanho = 5;
        moedasGanhas = 2;
        reacao = `${nome} tá com soninho... Que tal dormir um pouquinho antes de pular mais?`;
      } else {
        alegria = clampStatus(alegria + 28);
        energia = clampStatus(energia - 12);
        fome = clampStatus(fome - 8);
        higiene = clampStatus(higiene - 6);
        xpGanho = 25;
        moedasGanhas = 10;
        const falas = [
          `Ebaaa! Brincar com você é o máximo, ${jogador}!`,
          `Olha como eu pulo alto! *yippie!*`,
          `Mais uma vez! Isso foi super divertido!`,
        ];
        reacao = falas[Math.floor(Math.random() * falas.length)];
      }
      break;
    }
    case "dormir": {
      energia = clampStatus(energia + 35);
      fome = clampStatus(fome - 4);
      alegria = clampStatus(alegria + 5);
      xpGanho = 12;
      moedasGanhas = 4;
      const falas = [
        `Zzz... ${nome} tirou uma soneca mágica!`,
        `Bons sonhos! Acordei cheiinho de energia!`,
        `Que cobertor quentinho... Zzz...`,
      ];
      reacao = falas[Math.floor(Math.random() * falas.length)];
      break;
    }
    case "banho": {
      higiene = clampStatus(higiene + 35);
      alegria = clampStatus(alegria + 10);
      energia = clampStatus(energia - 4);
      xpGanho = 15;
      moedasGanhas = 6;
      const falas = [
        `Splash! Tantas bolhas de sabão brilhantes!`,
        `Tô cheirosinho e reluzente, ${jogador}!`,
        `Adoro banho quentinho com espuma!`,
      ];
      reacao = falas[Math.floor(Math.random() * falas.length)];
      break;
    }
  }

  let novoNivel = perfil.nivel;
  let novoXp = perfil.xp + xpGanho;
  let bonusMoedasNivel = 0;
  let subiuNivel = false;

  while (novoXp >= xpParaProximoNivel(novoNivel)) {
    novoXp -= xpParaProximoNivel(novoNivel);
    novoNivel += 1;
    bonusMoedasNivel += 25;
    subiuNivel = true;
  }

  const totalMoedasGanhas = moedasGanhas + bonusMoedasNivel;

  if (subiuNivel) {
    reacao = `🎉 UAU! ${nome} subiu para o Nível ${novoNivel} e ganhou +${bonusMoedasNivel} moedas bônus!`;
  }

  return {
    novoPerfil: {
      ...perfil,
      nivel: novoNivel,
      xp: novoXp,
      moedas: perfil.moedas + totalMoedasGanhas,
    },
    novoStatus: {
      fome,
      energia,
      alegria,
      higiene,
      ultima_atualizacao: new Date().toISOString(),
    },
    reacao,
    xpGanho,
    moedasGanhas: totalMoedasGanhas,
    subiuNivel,
  };
}
