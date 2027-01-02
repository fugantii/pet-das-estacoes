export type TipoPet = "cachorrinho" | "gatinho" | "dragaozinho";
export type Estacao = "primavera" | "verao" | "outono" | "inverno";
export type AcaoPet = "alimentar" | "brincar" | "dormir" | "banho";

export type CodigoMissao =
  | "primavera_flores"
  | "primavera_borboletas"
  | "primavera_piquenique"
  | "verao_picole"
  | "verao_protetor"
  | "verao_conchinhas"
  | "outono_folhas"
  | "outono_macas"
  | "outono_sopa"
  | "inverno_boneco"
  | "inverno_chocolate"
  | "inverno_cachecol";

export interface MissaoDefinicao {
  codigo: CodigoMissao;
  estacao: Estacao;
  titulo: string;
  descricao: string;
  emoji: string;
  recompensaXp: number;
  recompensaMoedas: number;
  corBotao: string;
}

export interface ProgressoEstacao {
  estacao: Estacao;
  cicloAtual: number;
  trofeusMestre: number;
  concluidasNoCiclo: CodigoMissao[];
  totalConcluidas: number;
}

export type ProgressoMissoesMapa = Record<Estacao, ProgressoEstacao>;

export type CodigoConquistaSecreta =
  | "viajante_tempo"
  | "chef_carinhoso"
  | "piloto_intocavel"
  | "cheio_de_estilo"
  | "fiel_companheiro"
  | "mecanico_mestre";

export interface ConquistaSecretaDefinicao {
  codigo: CodigoConquistaSecreta;
  titulo: string;
  dica: string;
  emoji: string;
  corBadge: string;
}

export interface BauDiarioPremio {
  dia: number;
  moedas: number;
  xp: number;
  alegriaMax: boolean;
  titulo: string;
  descricao: string;
}

export type KartCor =
  | "vermelho"
  | "azul"
  | "verde"
  | "amarelo"
  | "roxo"
  | "rosa";

export type KartMelhoriaTipo = "motor" | "pneus" | "turbo";

export interface KartMelhorias {
  motor: number;
  pneus: number;
  turbo: number;
}

export interface EstacoesVisitadasDia {
  data: string;
  estacoes: Estacao[];
}

export interface PerfilJogador {
  id: string;
  nome_jogador: string;
  nome_pet: string;
  tipo_pet: TipoPet;
  nivel: number;
  xp: number;
  moedas: number;
  estacao_atual: Estacao;
  ultimo_bau_data: string | null;
  dias_seguidos: number;
  conquistas_secretas: CodigoConquistaSecreta[];
  total_alimentacoes: number;
  estacoes_visitadas_dia: EstacoesVisitadasDia;
  kart_cor: KartCor;
  kart_melhorias: KartMelhorias;
  recorde_river_raid: number;
}

export interface StatusPet {
  fome: number;
  energia: number;
  alegria: number;
  higiene: number;
  ultima_atualizacao: string;
}

export interface ItemInventario {
  codigo_item: string;
  nome_item: string;
  categoria: "comida" | "acessorio" | "trofeu";
  quantidade: number;
  equipado: boolean;
}

export type CodigoAcessorio =
  | "oculos_sol"
  | "chapeu_palha"
  | "coroa_flores"
  | "gorro_cachecol"
  | "capa_explorador"
  | "coroa_campeao";

export type SlotAcessorio = "olhos" | "cabeca" | "corpo";

export interface AcessorioDefinicao {
  codigo: CodigoAcessorio;
  nome: string;
  descricao: string;
  preco: number;
  slot: SlotAcessorio;
  estacaoTema: Estacao | "campeao";
  etiqueta: string;
}

export type CodigoComida =
  | "biscoito_magico"
  | "cupcake_flores"
  | "picole_arco_iris"
  | "torta_maca"
  | "chocolate_marshmallow"
  | "fruta_dourada";

export interface ComidaDefinicao {
  codigo: CodigoComida;
  nome: string;
  descricao: string;
  emoji: string;
  preco: number;
  estacaoTema: Estacao | "especial";
  efeitos: {
    fome: number;
    energia: number;
    alegria: number;
    higiene?: number;
    xp: number;
  };
}

export const TROFEU_CAMPEONATO_CODIGO = "taca_4_estacoes";
export const PREMIO_CAMPEONATO_MOEDAS = 150;

export interface RecordeCorrida {
  melhor_pontuacao: number;
  melhor_distancia: number;
  total_corridas: number;
  melhor_estacao: Estacao;
  campeonatos_vencidos?: number;
  melhor_pontuacao_campeonato?: number;
}

export interface PetGameState {
  perfil: PerfilJogador;
  status: StatusPet;
  missoes: ProgressoMissoesMapa;
  inventario: ItemInventario[];
  recordeCorrida?: RecordeCorrida;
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

export const ESTACOES_LISTA: Estacao[] = [
  "primavera",
  "verao",
  "outono",
  "inverno",
];

export const ESTACOES_CONFIG: Record<
  Estacao,
  {
    nome: string;
    emoji: string;
    tituloMestre: string;
    gradienteFundo: string;
    gradientePalco: string;
    corBadge: string;
    corChao: string;
    corAtivo: string;
    frase: string;
  }
> = {
  primavera: {
    nome: "Primavera",
    emoji: "🌸",
    tituloMestre: "Mestre da Primavera",
    gradienteFundo: "from-sky-200 via-sky-50 to-emerald-100",
    gradientePalco: "from-sky-300 via-sky-100 to-emerald-100",
    corBadge: "bg-pink-100 text-pink-700 border-pink-300",
    corChao: "from-emerald-400 to-green-500",
    corAtivo: "from-pink-400 to-rose-500 border-rose-600 text-white",
    frase: "As flores estão desabrochando no jardim!",
  },
  verao: {
    nome: "Verão",
    emoji: "☀️",
    tituloMestre: "Mestre do Verão",
    gradienteFundo: "from-cyan-300 via-sky-200 to-amber-200",
    gradientePalco: "from-sky-400 via-cyan-200 to-amber-100",
    corBadge: "bg-amber-100 text-amber-800 border-amber-300",
    corChao: "from-amber-300 to-yellow-400",
    corAtivo: "from-amber-400 to-orange-500 border-orange-600 text-white",
    frase: "Sol brilhante e clima de praia e piscina!",
  },
  outono: {
    nome: "Outono",
    emoji: "🍂",
    tituloMestre: "Mestre do Outono",
    gradienteFundo: "from-orange-200 via-amber-100 to-yellow-100",
    gradientePalco: "from-amber-300 via-orange-200 to-yellow-100",
    corBadge: "bg-orange-100 text-orange-800 border-orange-300",
    corChao: "from-amber-500 to-orange-600",
    corAtivo: "from-orange-400 to-amber-600 border-amber-700 text-white",
    frase: "Folhinhas douradas caindo devagar no vento!",
  },
  inverno: {
    nome: "Inverno",
    emoji: "❄️",
    tituloMestre: "Mestre do Inverno",
    gradienteFundo: "from-blue-200 via-sky-100 to-indigo-200",
    gradientePalco: "from-sky-300 via-blue-100 to-indigo-100",
    corBadge: "bg-sky-100 text-sky-800 border-sky-300",
    corChao: "from-sky-100 to-blue-200",
    corAtivo: "from-sky-400 to-indigo-500 border-indigo-600 text-white",
    frase: "Montanhas nevadas e flocos de neve no ar!",
  },
};

export const MISSOES_CATALOG: MissaoDefinicao[] = [
  // Primavera
  {
    codigo: "primavera_flores",
    estacao: "primavera",
    titulo: "Plantar e regar 5 flores mágicas",
    descricao: "Plante as sementes no jardim e regue cada uma até florescer!",
    emoji: "🌷",
    recompensaXp: 35,
    recompensaMoedas: 20,
    corBotao: "from-emerald-400 to-green-500 border-green-600",
  },
  {
    codigo: "primavera_borboletas",
    estacao: "primavera",
    titulo: "Capturar 5 borboletas coloridas",
    descricao: "Toque rápido nas borboletas que voam pelo jardim!",
    emoji: "🦋",
    recompensaXp: 35,
    recompensaMoedas: 20,
    corBotao: "from-pink-400 to-fuchsia-500 border-fuchsia-600",
  },
  {
    codigo: "primavera_piquenique",
    estacao: "primavera",
    titulo: "Preparar um piquenique no jardim",
    descricao: "Escolha e arrume as comidinhas gostosas na toalha!",
    emoji: "🧺",
    recompensaXp: 40,
    recompensaMoedas: 25,
    corBotao: "from-sky-400 to-teal-500 border-teal-600",
  },
  // Verão
  {
    codigo: "verao_picole",
    estacao: "verao",
    titulo: "Preparar um picolé refrescante",
    descricao: "Escolha seu sabor favorito e congele rapidinho!",
    emoji: "🍧",
    recompensaXp: 35,
    recompensaMoedas: 20,
    corBotao: "from-rose-400 to-pink-500 border-pink-600",
  },
  {
    codigo: "verao_protetor",
    estacao: "verao",
    titulo: "Passar protetor solar no bichinho",
    descricao: "Proteja o bichinho do sol passando creme nos pontinhos!",
    emoji: "🧴",
    recompensaXp: 35,
    recompensaMoedas: 20,
    corBotao: "from-amber-400 to-orange-500 border-orange-600",
  },
  {
    codigo: "verao_conchinhas",
    estacao: "verao",
    titulo: "Mergulho para pegar conchinhas no mar",
    descricao: "Mergulhe no fundo do mar e pegue 5 conchinhas brilhantes!",
    emoji: "🐚",
    recompensaXp: 40,
    recompensaMoedas: 25,
    corBotao: "from-cyan-400 to-blue-500 border-blue-600",
  },
  // Outono
  {
    codigo: "outono_folhas",
    estacao: "outono",
    titulo: "Juntar 6 folhas secas que caem",
    descricao: "Clique nas folhas douradas antes que toquem o chão!",
    emoji: "🍂",
    recompensaXp: 35,
    recompensaMoedas: 20,
    corBotao: "from-orange-400 to-amber-500 border-amber-600",
  },
  {
    codigo: "outono_macas",
    estacao: "outono",
    titulo: "Colher maçãs frescas no pomar",
    descricao: "Encontre e colha 5 maçãs maduras da macieira!",
    emoji: "🍎",
    recompensaXp: 35,
    recompensaMoedas: 20,
    corBotao: "from-red-400 to-rose-500 border-rose-600",
  },
  {
    codigo: "outono_sopa",
    estacao: "outono",
    titulo: "Preparar uma sopinha quentinha",
    descricao: "Coloque os legumes na panela e mexa com carinho!",
    emoji: "🍲",
    recompensaXp: 40,
    recompensaMoedas: 25,
    corBotao: "from-amber-500 to-orange-600 border-orange-700",
  },
  // Inverno
  {
    codigo: "inverno_boneco",
    estacao: "inverno",
    titulo: "Montar um boneco de neve",
    descricao: "Empilhe as bolas de neve e coloque o chapéu e a cenoura!",
    emoji: "⛄",
    recompensaXp: 35,
    recompensaMoedas: 20,
    corBotao: "from-sky-400 to-blue-500 border-blue-600",
  },
  {
    codigo: "inverno_chocolate",
    estacao: "inverno",
    titulo: "Fazer chocolate quente com marshmallow",
    descricao: "Misture o leite com cacau e jogue marshmallows fofinhos!",
    emoji: "☕",
    recompensaXp: 35,
    recompensaMoedas: 20,
    corBotao: "from-amber-600 to-orange-700 border-amber-800",
  },
  {
    codigo: "inverno_cachecol",
    estacao: "inverno",
    titulo: "Enrolar um cachecol quentinho no bichinho",
    descricao: "Escolha a cor do cachecol e enrole bem quentinho!",
    emoji: "🧣",
    recompensaXp: 40,
    recompensaMoedas: 25,
    corBotao: "from-indigo-400 to-violet-500 border-violet-600",
  },
];

export const BONUS_MESTRE_ESTACAO = {
  xp: 50,
  moedas: 40,
  bonusRenovacaoMoedas: 10,
};

export const ACESSORIOS_CATALOG: AcessorioDefinicao[] = [
  {
    codigo: "oculos_sol",
    nome: "Óculos de Sol",
    descricao: "Estilo puro para curtir os dias ensolarados sem piscar!",
    preco: 30,
    slot: "olhos",
    estacaoTema: "verao",
    etiqueta: "☀️ Verão",
  },
  {
    codigo: "chapeu_palha",
    nome: "Chapéu de Palha",
    descricao: "Chapéu fresquinho de praia com fita azul super charmosa!",
    preco: 40,
    slot: "cabeca",
    estacaoTema: "verao",
    etiqueta: "☀️ Verão",
  },
  {
    codigo: "coroa_flores",
    nome: "Coroa de Flores",
    descricao: "Guirlanda florida cheia de pétalas coloridas da primavera!",
    preco: 45,
    slot: "cabeca",
    estacaoTema: "primavera",
    etiqueta: "🌸 Primavera",
  },
  {
    codigo: "gorro_cachecol",
    nome: "Gorro e Cachecol de Lã",
    descricao: "Conjunto quentinho com pompom e cachecol listrado de inverno!",
    preco: 55,
    slot: "cabeca",
    estacaoTema: "inverno",
    etiqueta: "❄️ Inverno",
  },
  {
    codigo: "capa_explorador",
    nome: "Capa de Explorador",
    descricao: "Capa mágica de outono com broche dourado de aventureiro!",
    preco: 65,
    slot: "corpo",
    estacaoTema: "outono",
    etiqueta: "🍂 Outono",
  },
  {
    codigo: "coroa_campeao",
    nome: "Coroa Dourada de Campeão",
    descricao: "Coroa real reluzente com joias brilhantes para verdadeiros campeões!",
    preco: 100,
    slot: "cabeca",
    estacaoTema: "campeao",
    etiqueta: "👑 Campeão",
  },
];

export const COMIDAS_CATALOG: ComidaDefinicao[] = [
  {
    codigo: "biscoito_magico",
    nome: "Biscoito Mágico",
    descricao: "Crocante e brilhante! Deixa a barriguinha feliz num instante.",
    emoji: "🍪",
    preco: 15,
    estacaoTema: "especial",
    efeitos: { fome: 35, energia: 5, alegria: 12, xp: 20 },
  },
  {
    codigo: "cupcake_flores",
    nome: "Cupcake de Flores",
    descricao: "Bolinho doce com cobertura florida de primavera!",
    emoji: "🧁",
    preco: 20,
    estacaoTema: "primavera",
    efeitos: { fome: 32, energia: 8, alegria: 22, xp: 25 },
  },
  {
    codigo: "picole_arco_iris",
    nome: "Picolé Arco-Íris",
    descricao: "Geladinho e colorido! Refresca e traz muita alegria no verão.",
    emoji: "🍧",
    preco: 20,
    estacaoTema: "verao",
    efeitos: { fome: 24, energia: 10, alegria: 30, xp: 25 },
  },
  {
    codigo: "torta_maca",
    nome: "Torta de Maçã Quentinha",
    descricao: "Assada na hora com maçãs do pomar de outono!",
    emoji: "🥧",
    preco: 25,
    estacaoTema: "outono",
    efeitos: { fome: 50, energia: 16, alegria: 15, xp: 30 },
  },
  {
    codigo: "chocolate_marshmallow",
    nome: "Chocolate com Marshmallow",
    descricao: "Caneca bem quentinha para recarregar energia no inverno!",
    emoji: "☕",
    preco: 25,
    estacaoTema: "inverno",
    efeitos: { fome: 28, energia: 36, alegria: 18, xp: 30 },
  },
  {
    codigo: "fruta_dourada",
    nome: "Fruta Estelar Dourada",
    descricao: "Super banquete mágico que restaura quase tudo de uma vez!",
    emoji: "🌟",
    preco: 40,
    estacaoTema: "especial",
    efeitos: { fome: 65, energia: 40, alegria: 40, higiene: 10, xp: 50 },
  },
];

export function getAcessorioPorCodigo(
  codigo: string
): AcessorioDefinicao | undefined {
  return ACESSORIOS_CATALOG.find((a) => a.codigo === codigo);
}

export function getComidaPorCodigo(
  codigo: string
): ComidaDefinicao | undefined {
  return COMIDAS_CATALOG.find((c) => c.codigo === codigo);
}

export function getAcessoriosEquipados(
  inventario: ItemInventario[]
): CodigoAcessorio[] {
  return inventario
    .filter(
      (item) =>
        item.categoria === "acessorio" &&
        item.quantidade > 0 &&
        item.equipado &&
        ACESSORIOS_CATALOG.some((a) => a.codigo === item.codigo_item)
    )
    .map((item) => item.codigo_item as CodigoAcessorio);
}

export function getMissoesDaEstacao(estacao: Estacao): MissaoDefinicao[] {
  return MISSOES_CATALOG.filter((m) => m.estacao === estacao);
}

export function getMissaoPorCodigo(
  codigo: CodigoMissao
): MissaoDefinicao | undefined {
  return MISSOES_CATALOG.find((m) => m.codigo === codigo);
}

export function criarMapaMissoesVazio(): ProgressoMissoesMapa {
  return {
    primavera: {
      estacao: "primavera",
      cicloAtual: 1,
      trofeusMestre: 0,
      concluidasNoCiclo: [],
      totalConcluidas: 0,
    },
    verao: {
      estacao: "verao",
      cicloAtual: 1,
      trofeusMestre: 0,
      concluidasNoCiclo: [],
      totalConcluidas: 0,
    },
    outono: {
      estacao: "outono",
      cicloAtual: 1,
      trofeusMestre: 0,
      concluidasNoCiclo: [],
      totalConcluidas: 0,
    },
    inverno: {
      estacao: "inverno",
      cicloAtual: 1,
      trofeusMestre: 0,
      concluidasNoCiclo: [],
      totalConcluidas: 0,
    },
  };
}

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

  const recompensa = aplicarRecompensaNoPerfil(perfil, xpGanho, moedasGanhas);

  if (recompensa.subiuNivel) {
    reacao = `🎉 UAU! ${nome} subiu para o Nível ${recompensa.novoPerfil.nivel} e ganhou +${recompensa.bonusMoedasNivel} moedas bônus!`;
  }

  return {
    novoPerfil: recompensa.novoPerfil,
    novoStatus: {
      fome,
      energia,
      alegria,
      higiene,
      ultima_atualizacao: new Date().toISOString(),
    },
    reacao,
    xpGanho,
    moedasGanhas: recompensa.totalMoedasGanhas,
    subiuNivel: recompensa.subiuNivel,
  };
}

export function aplicarRecompensaNoPerfil(
  perfil: PerfilJogador,
  xpGanho: number,
  moedasGanhas: number
): {
  novoPerfil: PerfilJogador;
  totalMoedasGanhas: number;
  bonusMoedasNivel: number;
  subiuNivel: boolean;
} {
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

  return {
    novoPerfil: {
      ...perfil,
      nivel: novoNivel,
      xp: novoXp,
      moedas: perfil.moedas + totalMoedasGanhas,
    },
    totalMoedasGanhas,
    bonusMoedasNivel,
    subiuNivel,
  };
}

// ==========================================
// BAÚ DE PRESENTE DIÁRIO & CONQUISTAS SECRETAS
// ==========================================

export function getDataBrasilHoje(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getDataBrasilOntem(date: Date = new Date()): string {
  const hojeStr = getDataBrasilHoje(date);
  const [y, m, d] = hojeStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - 1));
  return dt.toISOString().slice(0, 10);
}

export const BAU_DIARIO_PREMIOS: BauDiarioPremio[] = [
  {
    dia: 1,
    moedas: 20,
    xp: 0,
    alegriaMax: false,
    titulo: "Dia 1",
    descricao: "+20 Moedas",
  },
  {
    dia: 2,
    moedas: 30,
    xp: 0,
    alegriaMax: false,
    titulo: "Dia 2",
    descricao: "+30 Moedas",
  },
  {
    dia: 3,
    moedas: 40,
    xp: 25,
    alegriaMax: false,
    titulo: "Dia 3",
    descricao: "+40 Moedas + XP extra",
  },
  {
    dia: 4,
    moedas: 50,
    xp: 0,
    alegriaMax: false,
    titulo: "Dia 4",
    descricao: "+50 Moedas",
  },
  {
    dia: 5,
    moedas: 60,
    xp: 40,
    alegriaMax: false,
    titulo: "Dia 5",
    descricao: "+60 Moedas + XP extra",
  },
  {
    dia: 6,
    moedas: 80,
    xp: 0,
    alegriaMax: false,
    titulo: "Dia 6",
    descricao: "+80 Moedas",
  },
  {
    dia: 7,
    moedas: 150,
    xp: 0,
    alegriaMax: true,
    titulo: "Super Baú Dourado",
    descricao: "+150 Moedas + Alegria no máximo!",
  },
];

export const PREMIO_CONQUISTA_MOEDAS = 40;

export const CONQUISTAS_SECRETAS_CATALOG: ConquistaSecretaDefinicao[] = [
  {
    codigo: "viajante_tempo",
    titulo: "Viajante do Tempo",
    dica: "Visite todas as 4 estações no mesmo dia",
    emoji: "🧭",
    corBadge: "from-sky-100 to-emerald-100 border-sky-300",
  },
  {
    codigo: "chef_carinhoso",
    titulo: "Chef Carinhoso",
    dica: "Alimente seu bichinho 10 vezes no total",
    emoji: "👨‍🍳",
    corBadge: "from-orange-100 to-amber-100 border-orange-300",
  },
  {
    codigo: "piloto_intocavel",
    titulo: "Piloto Intocável",
    dica: "Termine uma corrida sem perder nenhum coração",
    emoji: "🛡️",
    corBadge: "from-rose-100 to-pink-100 border-rose-300",
  },
  {
    codigo: "cheio_de_estilo",
    titulo: "Cheio de Estilo",
    dica: "Equipe um acessório no pet e pinte o kart de outra cor",
    emoji: "😎",
    corBadge: "from-violet-100 to-fuchsia-100 border-violet-300",
  },
  {
    codigo: "fiel_companheiro",
    titulo: "Fiel Companheiro",
    dica: "Abra o Baú Diário por 3 dias seguidos",
    emoji: "💎",
    corBadge: "from-amber-100 to-yellow-100 border-amber-300",
  },
  {
    codigo: "mecanico_mestre",
    titulo: "Mecânico Mestre",
    dica: "Leve qualquer melhoria da Oficina de Kart até o nível 5",
    emoji: "🔧",
    corBadge: "from-indigo-100 to-cyan-100 border-indigo-300",
  },
];

export function getConquistaSecretaPorCodigo(
  codigo: CodigoConquistaSecreta
): ConquistaSecretaDefinicao | undefined {
  return CONQUISTAS_SECRETAS_CATALOG.find((c) => c.codigo === codigo);
}

// ==========================================
// OFICINA DE KART (CORES & MELHORIAS)
// ==========================================

export const MAX_NIVEL_KART = 5;

export const KART_CORES_CATALOG: {
  codigo: KartCor;
  nome: string;
  primaria: string;
  borda: string;
}[] = [
  {
    codigo: "vermelho",
    nome: "Vermelho Clássico",
    primaria: "#ef4444",
    borda: "#991b1b",
  },
  {
    codigo: "azul",
    nome: "Azul Turbo",
    primaria: "#3b82f6",
    borda: "#1d4ed8",
  },
  {
    codigo: "verde",
    nome: "Verde Esmeralda",
    primaria: "#10b981",
    borda: "#047857",
  },
  {
    codigo: "amarelo",
    nome: "Amarelo Ouro",
    primaria: "#f59e0b",
    borda: "#b45309",
  },
  {
    codigo: "roxo",
    nome: "Roxo Mágico",
    primaria: "#8b5cf6",
    borda: "#5b21b6",
  },
  {
    codigo: "rosa",
    nome: "Rosa Estelar",
    primaria: "#ec4899",
    borda: "#be185d",
  },
];

export function getKartCorConfig(cor?: string) {
  return (
    KART_CORES_CATALOG.find((c) => c.codigo === cor) ?? KART_CORES_CATALOG[0]
  );
}

export const KART_MELHORIAS_CATALOG: {
  tipo: KartMelhoriaTipo;
  nome: string;
  emoji: string;
  descricao: string;
}[] = [
  {
    tipo: "motor",
    nome: "Motor Turbinado",
    emoji: "🚀",
    descricao: "Aumenta a velocidade máxima do kart!",
  },
  {
    tipo: "pneus",
    nome: "Pneus Aderentes",
    emoji: "🛞",
    descricao: "Deixa as curvas mais rápidas e suaves!",
  },
  {
    tipo: "turbo",
    nome: "Tanque de Turbo",
    emoji: "⚡",
    descricao: "Faz o Turbo Estrela durar ainda mais!",
  },
];

export function getPrecoMelhoriaKart(nivelAtual: number): number {
  const precos: Record<number, number> = {
    1: 20,
    2: 35,
    3: 55,
    4: 80,
  };
  return precos[nivelAtual] ?? 80;
}
