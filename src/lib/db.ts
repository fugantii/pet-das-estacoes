import { neon } from "@neondatabase/serverless";
import {
  ACESSORIOS_CATALOG,
  aplicarRecompensaNoPerfil,
  BAU_DIARIO_PREMIOS,
  BONUS_MESTRE_ESTACAO,
  calcularDecaimento,
  clampStatus,
  criarMapaMissoesVazio,
  ESTACOES_CONFIG,
  ESTACOES_LISTA,
  FASES_VIDA_ORDER,
  getAcessorioPorCodigo,
  getAcessoriosEquipados,
  getComidaPorCodigo,
  getDataBrasilHoje,
  getDataBrasilOntem,
  getKartCorConfig,
  getMissaoPorCodigo,
  getMissoesDaEstacao,
  getPrecoMelhoriaKart,
  KART_CORES_CATALOG,
  MAX_NIVEL_KART,
  PREMIO_CAMPEONATO_MOEDAS,
  PREMIO_CONQUISTA_MOEDAS,
  TROFEU_CAMPEONATO_CODIGO,
  type CodigoAcessorio,
  type CodigoComida,
  type CodigoConquistaSecreta,
  type CodigoMissao,
  type Estacao,
  type EstacoesVisitadasDia,
  type FaseVida,
  type ItemInventario,
  type KartCor,
  type KartMelhorias,
  type KartMelhoriaTipo,
  type PerfilJogador,
  type PetGameState,
  type ProgressoMissoesMapa,
  type RecordeCorrida,
  type StatusPet,
  type TipoPet,
} from "./game";

function getSql() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "A variável de ambiente DATABASE_URL não está configurada."
    );
  }
  return neon(databaseUrl);
}

interface JoinedPetRow {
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
  conquistas_secretas: unknown;
  total_alimentacoes: number;
  estacoes_visitadas_dia: unknown;
  kart_cor: string | null;
  kart_melhorias: unknown;
  recorde_river_raid: number | null;
  fase_vida: string | null;
  data_nascimento: string | Date | null;
  horas_bem_cuidado: number | null;
  fome: number;
  energia: number;
  alegria: number;
  higiene: number;
  cocozinhos: number | null;
  esta_doente: boolean | null;
  luz_apagada: boolean | null;
  ultima_atualizacao: string | Date;
}

function parseJsonSafe<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "string") {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

function normalizarEstacoesVisitadas(
  raw: unknown,
  estacaoAtual: Estacao
): EstacoesVisitadasDia {
  const hoje = getDataBrasilHoje();
  const parsed = parseJsonSafe<Partial<EstacoesVisitadasDia>>(raw, {});
  if (parsed.data !== hoje || !Array.isArray(parsed.estacoes)) {
    return { data: hoje, estacoes: [estacaoAtual] };
  }
  const validas = parsed.estacoes.filter((e): e is Estacao =>
    ESTACOES_LISTA.includes(e)
  );
  if (!validas.includes(estacaoAtual)) {
    validas.push(estacaoAtual);
  }
  return { data: hoje, estacoes: Array.from(new Set(validas)) };
}

function normalizarKartMelhorias(raw: unknown): KartMelhorias {
  const parsed = parseJsonSafe<Partial<KartMelhorias>>(raw, {});
  const clampLvl = (v: unknown) => {
    const n = Number(v);
    if (!Number.isFinite(n) || n < 1) return 1;
    return Math.min(MAX_NIVEL_KART, Math.floor(n));
  };
  return {
    motor: clampLvl(parsed.motor),
    pneus: clampLvl(parsed.pneus),
    turbo: clampLvl(parsed.turbo),
  };
}

function mapRowToState(
  row: JoinedPetRow,
  missoes: ProgressoMissoesMapa,
  inventario: ItemInventario[],
  recordeCorrida: RecordeCorrida
): PetGameState {
  const conquistasRaw = parseJsonSafe<unknown[]>(row.conquistas_secretas, []);
  const conquistas = Array.isArray(conquistasRaw)
    ? (conquistasRaw.filter((c) => typeof c === "string") as CodigoConquistaSecreta[])
    : [];
  const kartCor = (
    KART_CORES_CATALOG.some((c) => c.codigo === row.kart_cor)
      ? row.kart_cor
      : "vermelho"
  ) as KartCor;

  const faseVida: FaseVida = FASES_VIDA_ORDER.includes(
    row.fase_vida as FaseVida
  )
    ? (row.fase_vida as FaseVida)
    : "bebe";
  const dataNascimento =
    row.data_nascimento instanceof Date
      ? row.data_nascimento.toISOString()
      : row.data_nascimento
      ? String(row.data_nascimento)
      : new Date().toISOString();

  return {
    perfil: {
      id: row.id,
      nome_jogador: row.nome_jogador,
      nome_pet: row.nome_pet,
      tipo_pet: row.tipo_pet,
      nivel: Number(row.nivel),
      xp: Number(row.xp),
      moedas: Number(row.moedas),
      estacao_atual: row.estacao_atual,
      ultimo_bau_data: row.ultimo_bau_data ?? null,
      dias_seguidos: Number(row.dias_seguidos) || 0,
      conquistas_secretas: conquistas,
      total_alimentacoes: Number(row.total_alimentacoes) || 0,
      estacoes_visitadas_dia: normalizarEstacoesVisitadas(
        row.estacoes_visitadas_dia,
        row.estacao_atual
      ),
      kart_cor: kartCor,
      kart_melhorias: normalizarKartMelhorias(row.kart_melhorias),
      recorde_river_raid: Number(row.recorde_river_raid) || 0,
      fase_vida: faseVida,
      data_nascimento: dataNascimento,
      horas_bem_cuidado: Number(row.horas_bem_cuidado) || 0,
    },
    status: {
      fome: Number(row.fome),
      energia: Number(row.energia),
      alegria: Number(row.alegria),
      higiene: Number(row.higiene),
      cocozinhos: Math.max(0, Math.min(3, Number(row.cocozinhos) || 0)),
      esta_doente: Boolean(row.esta_doente),
      luz_apagada: Boolean(row.luz_apagada),
      ultima_atualizacao:
        row.ultima_atualizacao instanceof Date
          ? row.ultima_atualizacao.toISOString()
          : String(row.ultima_atualizacao),
    },
    missoes,
    inventario,
    recordeCorrida,
  };
}

interface EstacaoProgressoRow {
  estacao: Estacao;
  ciclo_atual: number;
  trofeus_mestre: number;
}

interface MissaoConcluidaRow {
  codigo_missao: CodigoMissao;
  estacao: Estacao;
  ciclo: number;
}

export async function buscarProgressoMissoes(
  jogadorId: string
): Promise<ProgressoMissoesMapa> {
  const sql = getSql();
  const [progressoRows, concluidasRows] = (await Promise.all([
    sql`
      SELECT estacao, ciclo_atual, trofeus_mestre
      FROM estacao_progresso
      WHERE jogador_id = ${jogadorId}
    `,
    sql`
      SELECT codigo_missao, estacao, ciclo
      FROM missoes_concluidas
      WHERE jogador_id = ${jogadorId}
    `,
  ])) as [EstacaoProgressoRow[], MissaoConcluidaRow[]];

  const mapa = criarMapaMissoesVazio();

  for (const row of progressoRows) {
    if (ESTACOES_LISTA.includes(row.estacao)) {
      mapa[row.estacao].cicloAtual = Number(row.ciclo_atual) || 1;
      mapa[row.estacao].trofeusMestre = Number(row.trofeus_mestre) || 0;
    }
  }

  for (const row of concluidasRows) {
    if (!ESTACOES_LISTA.includes(row.estacao)) continue;
    const est = mapa[row.estacao];
    est.totalConcluidas += 1;
    if (
      Number(row.ciclo) === est.cicloAtual &&
      !est.concluidasNoCiclo.includes(row.codigo_missao)
    ) {
      est.concluidasNoCiclo.push(row.codigo_missao);
    }
  }

  return mapa;
}

interface InventarioRow {
  codigo_item: string;
  nome_item: string;
  categoria: "comida" | "acessorio" | "trofeu";
  quantidade: number;
  equipado: boolean;
}

export async function buscarInventario(
  jogadorId: string
): Promise<ItemInventario[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT codigo_item, nome_item, categoria, quantidade, equipado
    FROM inventario_itens
    WHERE jogador_id = ${jogadorId}
    ORDER BY adquirido_em ASC
  `) as InventarioRow[];

  return rows.map((row) => ({
    codigo_item: row.codigo_item,
    nome_item: row.nome_item,
    categoria: row.categoria,
    quantidade: Number(row.quantidade),
    equipado: Boolean(row.equipado),
  }));
}

interface RecordeCorridaRow {
  melhor_pontuacao: number;
  melhor_distancia: number;
  total_corridas: number;
  melhor_estacao: Estacao;
  campeonatos_vencidos: number;
  melhor_pontuacao_campeonato: number;
}

export async function buscarRecordeCorrida(
  jogadorId: string
): Promise<RecordeCorrida> {
  const sql = getSql();
  const rows = (await sql`
    SELECT
      melhor_pontuacao,
      melhor_distancia,
      total_corridas,
      melhor_estacao,
      campeonatos_vencidos,
      melhor_pontuacao_campeonato
    FROM corrida_recordes
    WHERE jogador_id = ${jogadorId}
    LIMIT 1
  `) as RecordeCorridaRow[];

  if (rows.length === 0) {
    return {
      melhor_pontuacao: 0,
      melhor_distancia: 0,
      total_corridas: 0,
      melhor_estacao: "primavera",
      campeonatos_vencidos: 0,
      melhor_pontuacao_campeonato: 0,
    };
  }

  const row = rows[0];
  return {
    melhor_pontuacao: Number(row.melhor_pontuacao) || 0,
    melhor_distancia: Number(row.melhor_distancia) || 0,
    total_corridas: Number(row.total_corridas) || 0,
    melhor_estacao: ESTACOES_LISTA.includes(row.melhor_estacao)
      ? row.melhor_estacao
      : "primavera",
    campeonatos_vencidos: Number(row.campeonatos_vencidos) || 0,
    melhor_pontuacao_campeonato: Number(row.melhor_pontuacao_campeonato) || 0,
  };
}

export async function buscarPetPorJogadorId(
  jogadorId: string
): Promise<PetGameState | null> {
  const sql = getSql();
  const [rawRows, missoes, inventario, recordeCorrida] = await Promise.all([
    sql`
      SELECT
        p.id,
        p.nome_jogador,
        p.nome_pet,
        p.tipo_pet,
        p.nivel,
        p.xp,
        p.moedas,
        p.estacao_atual,
        p.ultimo_bau_data,
        p.dias_seguidos,
        p.conquistas_secretas,
        p.total_alimentacoes,
        p.estacoes_visitadas_dia,
        p.kart_cor,
        p.kart_melhorias,
        p.recorde_river_raid,
        p.fase_vida,
        p.data_nascimento,
        p.horas_bem_cuidado,
        s.fome,
        s.energia,
        s.alegria,
        s.higiene,
        s.cocozinhos,
        s.esta_doente,
        s.luz_apagada,
        s.ultima_atualizacao
      FROM perfil_jogador p
      INNER JOIN status_pet s ON s.jogador_id = p.id
      WHERE p.id = ${jogadorId}
      LIMIT 1
    `,
    buscarProgressoMissoes(jogadorId),
    buscarInventario(jogadorId),
    buscarRecordeCorrida(jogadorId),
  ]);

  const rows = rawRows as JoinedPetRow[];

  if (rows.length === 0) {
    return null;
  }

  return mapRowToState(rows[0], missoes, inventario, recordeCorrida);
}

export async function criarNovoPet(params: {
  nomeJogador: string;
  nomePet: string;
  tipoPet: TipoPet;
  estacaoAtual?: Estacao;
}): Promise<PetGameState> {
  const sql = getSql();
  const estacao: Estacao = params.estacaoAtual ?? "primavera";
  const estacoesDiaInicial: EstacoesVisitadasDia = {
    data: getDataBrasilHoje(),
    estacoes: [estacao],
  };
  const melhoriasInicial: KartMelhorias = { motor: 1, pneus: 1, turbo: 1 };

  const perfis = (await sql`
    INSERT INTO perfil_jogador (
      nome_jogador,
      nome_pet,
      tipo_pet,
      nivel,
      xp,
      moedas,
      estacao_atual,
      estacoes_visitadas_dia,
      kart_cor,
      kart_melhorias,
      fase_vida,
      data_nascimento,
      horas_bem_cuidado
    )
    VALUES (
      ${params.nomeJogador},
      ${params.nomePet},
      ${params.tipoPet},
      1,
      0,
      50,
      ${estacao},
      ${JSON.stringify(estacoesDiaInicial)}::jsonb,
      'vermelho',
      ${JSON.stringify(melhoriasInicial)}::jsonb,
      'ovo',
      NOW(),
      0
    )
    RETURNING
      id,
      nome_jogador,
      nome_pet,
      tipo_pet,
      nivel,
      xp,
      moedas,
      estacao_atual,
      fase_vida,
      data_nascimento,
      horas_bem_cuidado
  `) as Omit<
    PerfilJogador,
    | "ultimo_bau_data"
    | "dias_seguidos"
    | "conquistas_secretas"
    | "total_alimentacoes"
    | "estacoes_visitadas_dia"
    | "kart_cor"
    | "kart_melhorias"
    | "recorde_river_raid"
  >[];

  const perfil = perfis[0];

  const statuses = (await sql`
    INSERT INTO status_pet (
      jogador_id,
      fome,
      energia,
      alegria,
      higiene,
      cocozinhos,
      esta_doente,
      luz_apagada,
      ultima_atualizacao
    )
    VALUES (
      ${perfil.id},
      80,
      85,
      85,
      90,
      0,
      false,
      false,
      NOW()
    )
    RETURNING
      fome,
      energia,
      alegria,
      higiene,
      cocozinhos,
      esta_doente,
      luz_apagada,
      ultima_atualizacao
  `) as StatusPet[];

  // Gift starter item in inventario_itens so inventory is initialized cleanly
  await sql`
    INSERT INTO inventario_itens (
      jogador_id,
      codigo_item,
      nome_item,
      categoria,
      quantidade
    )
    VALUES (
      ${perfil.id},
      'biscoito_magico',
      'Biscoito Mágico de Boas-Vindas',
      'comida',
      3
    )
    ON CONFLICT (jogador_id, codigo_item) DO NOTHING
  `;

  const status = statuses[0];
  return {
    perfil: {
      ...perfil,
      nivel: Number(perfil.nivel),
      xp: Number(perfil.xp),
      moedas: Number(perfil.moedas),
      ultimo_bau_data: null,
      dias_seguidos: 0,
      conquistas_secretas: [],
      total_alimentacoes: 0,
      estacoes_visitadas_dia: estacoesDiaInicial,
      kart_cor: "vermelho",
      kart_melhorias: melhoriasInicial,
      recorde_river_raid: 0,
      fase_vida: "ovo",
      data_nascimento:
        (perfil.data_nascimento as unknown) instanceof Date
          ? (perfil.data_nascimento as unknown as Date).toISOString()
          : String(perfil.data_nascimento ?? new Date().toISOString()),
      horas_bem_cuidado: Number(perfil.horas_bem_cuidado) || 0,
    },
    status: {
      fome: Number(status.fome),
      energia: Number(status.energia),
      alegria: Number(status.alegria),
      higiene: Number(status.higiene),
      cocozinhos: Number(status.cocozinhos) || 0,
      esta_doente: Boolean(status.esta_doente),
      luz_apagada: Boolean(status.luz_apagada),
      ultima_atualizacao:
        (status.ultima_atualizacao as unknown) instanceof Date
          ? (status.ultima_atualizacao as unknown as Date).toISOString()
          : String(status.ultima_atualizacao),
    },
    missoes: criarMapaMissoesVazio(),
    inventario: [
      {
        codigo_item: "biscoito_magico",
        nome_item: "Biscoito Mágico de Boas-Vindas",
        categoria: "comida",
        quantidade: 3,
        equipado: false,
      },
    ],
    recordeCorrida: {
      melhor_pontuacao: 0,
      melhor_distancia: 0,
      total_corridas: 0,
      melhor_estacao: estacao,
      campeonatos_vencidos: 0,
      melhor_pontuacao_campeonato: 0,
    },
  };
}

export async function salvarEstadoPet(
  perfil: PerfilJogador,
  status: StatusPet
): Promise<void> {
  const sql = getSql();
  await sql`
    UPDATE perfil_jogador
    SET
      nivel = ${perfil.nivel},
      xp = ${perfil.xp},
      moedas = ${perfil.moedas},
      estacao_atual = ${perfil.estacao_atual},
      fase_vida = ${perfil.fase_vida},
      horas_bem_cuidado = ${perfil.horas_bem_cuidado},
      atualizado_em = NOW()
    WHERE id = ${perfil.id}
  `;

  await sql`
    UPDATE status_pet
    SET
      fome = ${status.fome},
      energia = ${status.energia},
      alegria = ${status.alegria},
      higiene = ${status.higiene},
      cocozinhos = ${status.cocozinhos ?? 0},
      esta_doente = ${Boolean(status.esta_doente)},
      luz_apagada = ${Boolean(status.luz_apagada)},
      ultima_atualizacao = ${status.ultima_atualizacao}::timestamptz
    WHERE jogador_id = ${perfil.id}
  `;
}

export async function atualizarEstacaoPet(
  jogadorId: string,
  estacao: Estacao
): Promise<{
  estado: PetGameState | null;
  novasConquistas: CodigoConquistaSecreta[];
}> {
  const sql = getSql();
  const atual = await buscarPetPorJogadorId(jogadorId);
  if (!atual) {
    return { estado: null, novasConquistas: [] };
  }

  const hoje = getDataBrasilHoje();
  const prevDia = atual.perfil.estacoes_visitadas_dia;
  const estacoesHoje =
    prevDia.data === hoje ? [...prevDia.estacoes] : [];
  if (!estacoesHoje.includes(estacao)) {
    estacoesHoje.push(estacao);
  }
  const novoEstacoesDia: EstacoesVisitadasDia = {
    data: hoje,
    estacoes: estacoesHoje,
  };

  await sql`
    UPDATE perfil_jogador
    SET
      estacao_atual = ${estacao},
      estacoes_visitadas_dia = ${JSON.stringify(novoEstacoesDia)}::jsonb,
      atualizado_em = NOW()
    WHERE id = ${jogadorId}
  `;

  return verificarEDesbloquearConquistasNoBanco(jogadorId);
}

export async function incrementarAlimentacaoNoBanco(
  jogadorId: string
): Promise<void> {
  const sql = getSql();
  await sql`
    UPDATE perfil_jogador
    SET
      total_alimentacoes = COALESCE(total_alimentacoes, 0) + 1,
      atualizado_em = NOW()
    WHERE id = ${jogadorId}
  `;
}

export async function verificarEDesbloquearConquistasNoBanco(
  jogadorId: string,
  context?: { pilotoIntocavel?: boolean }
): Promise<{
  estado: PetGameState | null;
  novasConquistas: CodigoConquistaSecreta[];
}> {
  const estadoAtual = await buscarPetPorJogadorId(jogadorId);
  if (!estadoAtual) {
    return { estado: null, novasConquistas: [] };
  }

  const jaDesbloqueadas = new Set<CodigoConquistaSecreta>(
    estadoAtual.perfil.conquistas_secretas
  );
  const novas: CodigoConquistaSecreta[] = [];
  const hoje = getDataBrasilHoje();

  // 1. Viajante do Tempo: visitar todas as 4 estações no mesmo dia
  if (
    !jaDesbloqueadas.has("viajante_tempo") &&
    estadoAtual.perfil.estacoes_visitadas_dia.data === hoje &&
    ESTACOES_LISTA.every((e) =>
      estadoAtual.perfil.estacoes_visitadas_dia.estacoes.includes(e)
    )
  ) {
    novas.push("viajante_tempo");
  }

  // 2. Chef Carinhoso: alimentar o pet 10 vezes no total
  if (
    !jaDesbloqueadas.has("chef_carinhoso") &&
    estadoAtual.perfil.total_alimentacoes >= 10
  ) {
    novas.push("chef_carinhoso");
  }

  // 3. Piloto Intocável: terminar uma corrida sem perder nenhum coração
  if (
    !jaDesbloqueadas.has("piloto_intocavel") &&
    context?.pilotoIntocavel === true
  ) {
    novas.push("piloto_intocavel");
  }

  // 4. Cheio de Estilo: equipar um acessório no pet e pintar o kart de outra cor
  const acessoriosEquipados = getAcessoriosEquipados(estadoAtual.inventario);
  if (
    !jaDesbloqueadas.has("cheio_de_estilo") &&
    acessoriosEquipados.length > 0 &&
    estadoAtual.perfil.kart_cor !== "vermelho"
  ) {
    novas.push("cheio_de_estilo");
  }

  // 5. Fiel Companheiro: abrir o Baú Diário por 3 dias seguidos
  if (
    !jaDesbloqueadas.has("fiel_companheiro") &&
    estadoAtual.perfil.dias_seguidos >= 3
  ) {
    novas.push("fiel_companheiro");
  }

  // 6. Mecânico Mestre: levar qualquer melhoria da Oficina de Kart até o nível 5
  const m = estadoAtual.perfil.kart_melhorias;
  if (
    !jaDesbloqueadas.has("mecanico_mestre") &&
    (m.motor >= 5 || m.pneus >= 5 || m.turbo >= 5)
  ) {
    novas.push("mecanico_mestre");
  }

  if (novas.length === 0) {
    return { estado: estadoAtual, novasConquistas: [] };
  }

  const listaAtualizada = [...estadoAtual.perfil.conquistas_secretas, ...novas];
  const bonusMoedas = novas.length * PREMIO_CONQUISTA_MOEDAS;

  const sql = getSql();
  await sql`
    UPDATE perfil_jogador
    SET
      conquistas_secretas = ${JSON.stringify(listaAtualizada)}::jsonb,
      moedas = moedas + ${bonusMoedas},
      atualizado_em = NOW()
    WHERE id = ${jogadorId}
  `;

  const estadoAtualizado = await buscarPetPorJogadorId(jogadorId);
  return {
    estado: estadoAtualizado,
    novasConquistas: novas,
  };
}

export async function concluirMissaoNoBanco(
  jogadorId: string,
  codigoMissao: CodigoMissao
): Promise<{
  estado: PetGameState;
  jaConcluida: boolean;
  xpGanho: number;
  moedasGanhas: number;
  subiuNivel: boolean;
  mestreDesbloqueado: boolean;
  reacao: string;
} | null> {
  const estadoAtual = await buscarPetPorJogadorId(jogadorId);
  if (!estadoAtual) return null;

  const missao = getMissaoPorCodigo(codigoMissao);
  if (!missao) return null;

  const sql = getSql();
  await sql`
    INSERT INTO estacao_progresso (jogador_id, estacao, ciclo_atual, trofeus_mestre)
    VALUES (${jogadorId}, ${missao.estacao}, 1, 0)
    ON CONFLICT (jogador_id, estacao) DO NOTHING
  `;

  const cicloAtual = estadoAtual.missoes[missao.estacao].cicloAtual;

  const inserted = (await sql`
    INSERT INTO missoes_concluidas (
      jogador_id,
      codigo_missao,
      titulo,
      estacao,
      recompensa_xp,
      recompensa_moedas,
      ciclo
    )
    VALUES (
      ${jogadorId},
      ${missao.codigo},
      ${missao.titulo},
      ${missao.estacao},
      ${missao.recompensaXp},
      ${missao.recompensaMoedas},
      ${cicloAtual}
    )
    ON CONFLICT (jogador_id, codigo_missao, ciclo) DO NOTHING
    RETURNING id
  `) as { id: string }[];

  if (inserted.length === 0) {
    return {
      estado: estadoAtual,
      jaConcluida: true,
      xpGanho: 0,
      moedasGanhas: 0,
      subiuNivel: false,
      mestreDesbloqueado: false,
      reacao: `${missao.emoji} Essa missão já foi concluída nesta rodada!`,
    };
  }

  const concluidasCicloRows = (await sql`
    SELECT codigo_missao
    FROM missoes_concluidas
    WHERE jogador_id = ${jogadorId}
      AND estacao = ${missao.estacao}
      AND ciclo = ${cicloAtual}
  `) as { codigo_missao: CodigoMissao }[];

  const totalDaEstacao = getMissoesDaEstacao(missao.estacao).length;
  const mestreDesbloqueado = concluidasCicloRows.length >= totalDaEstacao;

  let xpGanho = missao.recompensaXp;
  let moedasBase = missao.recompensaMoedas;

  if (mestreDesbloqueado) {
    xpGanho += BONUS_MESTRE_ESTACAO.xp;
    moedasBase += BONUS_MESTRE_ESTACAO.moedas;

    await sql`
      UPDATE estacao_progresso
      SET trofeus_mestre = trofeus_mestre + 1, atualizado_em = NOW()
      WHERE jogador_id = ${jogadorId} AND estacao = ${missao.estacao}
    `;

    const estInfo = ESTACOES_CONFIG[missao.estacao];
    const codigoTrofeu = `trofeu_mestre_${missao.estacao}`;
    const nomeTrofeu = `Troféu ${estInfo.tituloMestre}`;

    await sql`
      INSERT INTO inventario_itens (
        jogador_id,
        codigo_item,
        nome_item,
        categoria,
        quantidade
      )
      VALUES (
        ${jogadorId},
        ${codigoTrofeu},
        ${nomeTrofeu},
        'trofeu',
        1
      )
      ON CONFLICT (jogador_id, codigo_item)
      DO UPDATE SET quantidade = inventario_itens.quantidade + 1
    `;
  }

  const recompensa = aplicarRecompensaNoPerfil(
    estadoAtual.perfil,
    xpGanho,
    moedasBase
  );

  const novoStatus: StatusPet = {
    ...estadoAtual.status,
    alegria: clampStatus(estadoAtual.status.alegria + 12),
    ultima_atualizacao: new Date().toISOString(),
  };

  await salvarEstadoPet(recompensa.novoPerfil, novoStatus);
  const [missoesAtualizadas, inventarioAtualizado] = await Promise.all([
    buscarProgressoMissoes(jogadorId),
    buscarInventario(jogadorId),
  ]);

  const estInfo = ESTACOES_CONFIG[missao.estacao];
  let reacao = `${missao.emoji} Obaaa! Missão "${missao.titulo}" concluída! +${xpGanho} XP e +${recompensa.totalMoedasGanhas} moedas!`;
  if (mestreDesbloqueado) {
    reacao = `🏆 INCRÍVEL! Você ganhou o troféu ${estInfo.tituloMestre} (+${BONUS_MESTRE_ESTACAO.xp} XP e +${BONUS_MESTRE_ESTACAO.moedas} moedas bônus)!`;
  } else if (recompensa.subiuNivel) {
    reacao = `🎉 UAU! ${estadoAtual.perfil.nome_pet} completou a missão e subiu para o Nível ${recompensa.novoPerfil.nivel}!`;
  }

  return {
    estado: {
      perfil: recompensa.novoPerfil,
      status: novoStatus,
      missoes: missoesAtualizadas,
      inventario: inventarioAtualizado,
    },
    jaConcluida: false,
    xpGanho,
    moedasGanhas: recompensa.totalMoedasGanhas,
    subiuNivel: recompensa.subiuNivel,
    mestreDesbloqueado,
    reacao,
  };
}

export async function renovarMissoesNoBanco(
  jogadorId: string,
  estacao: Estacao
): Promise<{
  estado: PetGameState;
  renovado: boolean;
  moedasGanhas: number;
  reacao: string;
} | null> {
  const estadoAtual = await buscarPetPorJogadorId(jogadorId);
  if (!estadoAtual) return null;

  const progresso = estadoAtual.missoes[estacao];
  const totalDaEstacao = getMissoesDaEstacao(estacao).length;
  if (progresso.concluidasNoCiclo.length < totalDaEstacao) {
    return {
      estado: estadoAtual,
      renovado: false,
      moedasGanhas: 0,
      reacao: "Complete todas as 3 missões da estação antes de renovar!",
    };
  }

  const sql = getSql();
  await sql`
    INSERT INTO estacao_progresso (jogador_id, estacao, ciclo_atual, trofeus_mestre)
    VALUES (${jogadorId}, ${estacao}, 2, 0)
    ON CONFLICT (jogador_id, estacao)
    DO UPDATE SET ciclo_atual = estacao_progresso.ciclo_atual + 1, atualizado_em = NOW()
  `;

  const moedasGanhas = BONUS_MESTRE_ESTACAO.bonusRenovacaoMoedas;
  const novoPerfil: PerfilJogador = {
    ...estadoAtual.perfil,
    moedas: estadoAtual.perfil.moedas + moedasGanhas,
  };

  await salvarEstadoPet(novoPerfil, estadoAtual.status);
  const missoesAtualizadas = await buscarProgressoMissoes(jogadorId);

  const info = ESTACOES_CONFIG[estacao];
  return {
    estado: {
      perfil: novoPerfil,
      status: estadoAtual.status,
      missoes: missoesAtualizadas,
      inventario: estadoAtual.inventario,
    },
    renovado: true,
    moedasGanhas,
    reacao: `🔄 Missões de ${info.nome} renovadas! Nova rodada liberada (+${moedasGanhas} moedas de incentivo)!`,
  };
}

export async function comprarItemNoBanco(
  jogadorId: string,
  codigoItem: string
): Promise<
  | {
      ok: true;
      estado: PetGameState;
      categoria: "acessorio" | "comida";
      reacao: string;
    }
  | { ok: false; error: string; status: number }
> {
  const acessorio = getAcessorioPorCodigo(codigoItem);
  const comida = getComidaPorCodigo(codigoItem);

  if (!acessorio && !comida) {
    return { ok: false, error: "Item não encontrado na lojinha.", status: 400 };
  }

  const estadoAtual = await buscarPetPorJogadorId(jogadorId);
  if (!estadoAtual) {
    return { ok: false, error: "Bichinho não encontrado.", status: 404 };
  }

  const sql = getSql();

  if (acessorio) {
    const jaTem = estadoAtual.inventario.some(
      (i) => i.codigo_item === acessorio.codigo && i.quantidade > 0
    );
    if (jaTem) {
      return {
        ok: false,
        error: "Você já comprou esse acessório! É só equipar.",
        status: 400,
      };
    }

    const cobrou = (await sql`
      UPDATE perfil_jogador
      SET moedas = moedas - ${acessorio.preco}, atualizado_em = NOW()
      WHERE id = ${jogadorId} AND moedas >= ${acessorio.preco}
      RETURNING moedas
    `) as { moedas: number }[];

    if (cobrou.length === 0) {
      return {
        ok: false,
        error: `Faltam moedinhas! Você precisa de ${acessorio.preco} moedas.`,
        status: 400,
      };
    }

    // Unequip any other accessory sharing the same slot before auto-equipping
    const mesmoSlot = ACESSORIOS_CATALOG.filter(
      (a) => a.slot === acessorio.slot
    ).map((a) => a.codigo);
    for (const outroCodigo of mesmoSlot) {
      await sql`
        UPDATE inventario_itens
        SET equipado = false
        WHERE jogador_id = ${jogadorId} AND codigo_item = ${outroCodigo}
      `;
    }

    await sql`
      INSERT INTO inventario_itens (
        jogador_id,
        codigo_item,
        nome_item,
        categoria,
        quantidade,
        equipado
      )
      VALUES (
        ${jogadorId},
        ${acessorio.codigo},
        ${acessorio.nome},
        'acessorio',
        1,
        true
      )
      ON CONFLICT (jogador_id, codigo_item)
      DO UPDATE SET quantidade = 1, equipado = true
    `;

    const atualizado = await buscarPetPorJogadorId(jogadorId);
    if (!atualizado) {
      return { ok: false, error: "Bichinho não encontrado.", status: 404 };
    }

    return {
      ok: true,
      estado: atualizado,
      categoria: "acessorio",
      reacao: `🛍️ Obaaa! ${estadoAtual.perfil.nome_pet} ganhou e vestiu "${acessorio.nome}"! Ficou lindão!`,
    };
  }

  // Special food purchase
  const itemComida = comida!;
  const cobrou = (await sql`
    UPDATE perfil_jogador
    SET moedas = moedas - ${itemComida.preco}, atualizado_em = NOW()
    WHERE id = ${jogadorId} AND moedas >= ${itemComida.preco}
    RETURNING moedas
  `) as { moedas: number }[];

  if (cobrou.length === 0) {
    return {
      ok: false,
      error: `Faltam moedinhas! Você precisa de ${itemComida.preco} moedas.`,
      status: 400,
    };
  }

  await sql`
    INSERT INTO inventario_itens (
      jogador_id,
      codigo_item,
      nome_item,
      categoria,
      quantidade,
      equipado
    )
    VALUES (
      ${jogadorId},
      ${itemComida.codigo},
      ${itemComida.nome},
      'comida',
      1,
      false
    )
    ON CONFLICT (jogador_id, codigo_item)
    DO UPDATE SET quantidade = inventario_itens.quantidade + 1
  `;

  const atualizado = await buscarPetPorJogadorId(jogadorId);
  if (!atualizado) {
    return { ok: false, error: "Bichinho não encontrado.", status: 404 };
  }

  return {
    ok: true,
    estado: atualizado,
    categoria: "comida",
    reacao: `${itemComida.emoji} Você comprou "${itemComida.nome}" para a mochila do ${estadoAtual.perfil.nome_pet}!`,
  };
}

export async function alternarAcessorioNoBanco(
  jogadorId: string,
  codigoAcessorio: CodigoAcessorio,
  equipar: boolean
): Promise<
  | {
      ok: true;
      estado: PetGameState;
      novasConquistas: CodigoConquistaSecreta[];
      reacao: string;
    }
  | { ok: false; error: string; status: number }
> {
  const acessorio = getAcessorioPorCodigo(codigoAcessorio);
  if (!acessorio) {
    return { ok: false, error: "Acessório inválido.", status: 400 };
  }

  const estadoAtual = await buscarPetPorJogadorId(jogadorId);
  if (!estadoAtual) {
    return { ok: false, error: "Bichinho não encontrado.", status: 404 };
  }

  const possui = estadoAtual.inventario.some(
    (i) =>
      i.codigo_item === codigoAcessorio &&
      i.categoria === "acessorio" &&
      i.quantidade > 0
  );

  if (!possui) {
    return {
      ok: false,
      error: "Você ainda não comprou esse acessório na Lojinha!",
      status: 400,
    };
  }

  const sql = getSql();

  if (equipar) {
    const mesmoSlot = ACESSORIOS_CATALOG.filter(
      (a) => a.slot === acessorio.slot
    ).map((a) => a.codigo);
    for (const outroCodigo of mesmoSlot) {
      await sql`
        UPDATE inventario_itens
        SET equipado = false
        WHERE jogador_id = ${jogadorId} AND codigo_item = ${outroCodigo}
      `;
    }
  }

  await sql`
    UPDATE inventario_itens
    SET equipado = ${equipar}
    WHERE jogador_id = ${jogadorId} AND codigo_item = ${codigoAcessorio}
  `;

  const check = await verificarEDesbloquearConquistasNoBanco(jogadorId);
  if (!check.estado) {
    return { ok: false, error: "Bichinho não encontrado.", status: 404 };
  }

  return {
    ok: true,
    estado: check.estado,
    novasConquistas: check.novasConquistas,
    reacao: equipar
      ? `✨ ${estadoAtual.perfil.nome_pet} colocou "${acessorio.nome}"! Que estilo!`
      : `👕 ${estadoAtual.perfil.nome_pet} guardou "${acessorio.nome}" no armário.`,
  };
}

export async function usarComidaEspecialNoBanco(
  jogadorId: string,
  codigoComida: CodigoComida
): Promise<
  | {
      ok: true;
      estado: PetGameState;
      xpGanho: number;
      moedasGanhas: number;
      subiuNivel: boolean;
      novasConquistas: CodigoConquistaSecreta[];
      reacao: string;
    }
  | { ok: false; error: string; status: number }
> {
  const comida = getComidaPorCodigo(codigoComida);
  if (!comida) {
    return { ok: false, error: "Comidinha inválida.", status: 400 };
  }

  const estadoAtual = await buscarPetPorJogadorId(jogadorId);
  if (!estadoAtual) {
    return { ok: false, error: "Bichinho não encontrado.", status: 404 };
  }

  const sql = getSql();
  const consumiu = (await sql`
    UPDATE inventario_itens
    SET quantidade = quantidade - 1
    WHERE jogador_id = ${jogadorId}
      AND codigo_item = ${codigoComida}
      AND categoria = 'comida'
      AND quantidade > 0
    RETURNING quantidade
  `) as { quantidade: number }[];

  if (consumiu.length === 0) {
    return {
      ok: false,
      error: "Acabou essa comidinha! Compre mais na Lojinha.",
      status: 400,
    };
  }

  const decaimento = calcularDecaimento(
    estadoAtual.status,
    Date.now(),
    estadoAtual.perfil.fase_vida
  );
  const statusBase = decaimento.mudou ? decaimento.status : estadoAtual.status;

  const novoStatus: StatusPet = {
    ...statusBase,
    fome: clampStatus(statusBase.fome + comida.efeitos.fome),
    energia: clampStatus(statusBase.energia + comida.efeitos.energia),
    alegria: clampStatus(statusBase.alegria + comida.efeitos.alegria),
    higiene: clampStatus(statusBase.higiene + (comida.efeitos.higiene ?? 0)),
    ultima_atualizacao: new Date().toISOString(),
  };

  const recompensa = aplicarRecompensaNoPerfil(
    estadoAtual.perfil,
    comida.efeitos.xp,
    0
  );

  await salvarEstadoPet(recompensa.novoPerfil, novoStatus);
  await incrementarAlimentacaoNoBanco(jogadorId);
  const check = await verificarEDesbloquearConquistasNoBanco(jogadorId);
  const inventarioAtualizado =
    check.estado?.inventario ?? (await buscarInventario(jogadorId));

  let reacao = `${comida.emoji} Nham nham! ${estadoAtual.perfil.nome_pet} adorou "${comida.nome}" (+${comida.efeitos.xp} XP)!`;
  if (recompensa.subiuNivel) {
    reacao = `🎉 UAU! Com "${comida.nome}", ${estadoAtual.perfil.nome_pet} subiu para o Nível ${recompensa.novoPerfil.nivel} (+${recompensa.bonusMoedasNivel} moedas)!`;
  }

  return {
    ok: true,
    estado: check.estado ?? {
      perfil: recompensa.novoPerfil,
      status: novoStatus,
      missoes: estadoAtual.missoes,
      inventario: inventarioAtualizado,
      recordeCorrida: estadoAtual.recordeCorrida,
    },
    xpGanho: comida.efeitos.xp,
    moedasGanhas: recompensa.totalMoedasGanhas,
    subiuNivel: recompensa.subiuNivel,
    novasConquistas: check.novasConquistas,
    reacao,
  };
}

export async function salvarResultadoCorridaNoBanco(params: {
  jogadorId: string;
  pontuacao: number;
  distancia: number;
  moedasColetadas: number;
  estacao: Estacao;
  modo?: "livre" | "campeonato";
  campeonatoVencido?: boolean;
  etapaAlcancada?: number;
  semPerderCoracao?: boolean;
}): Promise<
  | {
      ok: true;
      estado: PetGameState;
      novoRecorde: boolean;
      xpGanho: number;
      moedasGanhas: number;
      subiuNivel: boolean;
      novasConquistas: CodigoConquistaSecreta[];
      reacao: string;
    }
  | { ok: false; error: string; status: number }
> {
  const {
    jogadorId,
    pontuacao,
    distancia,
    moedasColetadas,
    estacao,
    modo = "livre",
    campeonatoVencido = false,
    etapaAlcancada = 1,
    semPerderCoracao = false,
  } = params;
  const estadoAtual = await buscarPetPorJogadorId(jogadorId);
  if (!estadoAtual) {
    return { ok: false, error: "Bichinho não encontrado.", status: 404 };
  }

  const recordeAnterior = estadoAtual.recordeCorrida ?? {
    melhor_pontuacao: 0,
    melhor_distancia: 0,
    total_corridas: 0,
    melhor_estacao: estacao,
    campeonatos_vencidos: 0,
    melhor_pontuacao_campeonato: 0,
  };

  const isCampeonato = modo === "campeonato";
  const novoRecorde = isCampeonato
    ? pontuacao > (recordeAnterior.melhor_pontuacao_campeonato ?? 0)
    : pontuacao > recordeAnterior.melhor_pontuacao ||
      (recordeAnterior.total_corridas === 0 && pontuacao > 0);

  const melhorPontuacao = Math.max(recordeAnterior.melhor_pontuacao, pontuacao);
  const melhorDistancia = Math.max(recordeAnterior.melhor_distancia, distancia);
  const melhorEstacao =
    pontuacao >= recordeAnterior.melhor_pontuacao
      ? estacao
      : recordeAnterior.melhor_estacao;
  const melhorPontuacaoCamp = isCampeonato
    ? Math.max(recordeAnterior.melhor_pontuacao_campeonato ?? 0, pontuacao)
    : recordeAnterior.melhor_pontuacao_campeonato ?? 0;
  const campInc = isCampeonato && campeonatoVencido ? 1 : 0;

  const sql = getSql();
  await sql`
    INSERT INTO corrida_recordes (
      jogador_id,
      melhor_pontuacao,
      melhor_distancia,
      total_corridas,
      melhor_estacao,
      campeonatos_vencidos,
      melhor_pontuacao_campeonato,
      atualizado_em
    )
    VALUES (
      ${jogadorId},
      ${melhorPontuacao},
      ${melhorDistancia},
      1,
      ${melhorEstacao},
      ${campInc},
      ${melhorPontuacaoCamp},
      NOW()
    )
    ON CONFLICT (jogador_id)
    DO UPDATE SET
      melhor_pontuacao = GREATEST(corrida_recordes.melhor_pontuacao, ${pontuacao}),
      melhor_distancia = GREATEST(corrida_recordes.melhor_distancia, ${distancia}),
      total_corridas = corrida_recordes.total_corridas + 1,
      melhor_estacao = CASE
        WHEN ${pontuacao} >= corrida_recordes.melhor_pontuacao THEN ${estacao}
        ELSE corrida_recordes.melhor_estacao
      END,
      campeonatos_vencidos = corrida_recordes.campeonatos_vencidos + ${campInc},
      melhor_pontuacao_campeonato = GREATEST(
        corrida_recordes.melhor_pontuacao_campeonato,
        ${isCampeonato ? pontuacao : 0}
      ),
      atualizado_em = NOW()
  `;

  if (isCampeonato && campeonatoVencido) {
    await sql`
      INSERT INTO inventario_itens (
        jogador_id,
        codigo_item,
        nome_item,
        categoria,
        quantidade
      )
      VALUES (
        ${jogadorId},
        ${TROFEU_CAMPEONATO_CODIGO},
        'Taça das 4 Estações',
        'trofeu',
        1
      )
      ON CONFLICT (jogador_id, codigo_item)
      DO UPDATE SET quantidade = inventario_itens.quantidade + 1
    `;
  }

  // Convert race performance into real Coins + XP for the pet
  let moedasBase: number;
  let xpGanho: number;
  let alegriaDelta = 22;

  if (isCampeonato && campeonatoVencido) {
    moedasBase = moedasColetadas + PREMIO_CAMPEONATO_MOEDAS;
    xpGanho = Math.max(150, 140 + Math.floor(distancia / 40) + moedasColetadas);
    alegriaDelta = 100;
  } else if (isCampeonato) {
    moedasBase = Math.max(5, moedasColetadas);
    xpGanho = Math.max(
      15,
      Math.min(120, 15 + etapaAlcancada * 12 + moedasColetadas)
    );
    alegriaDelta = 15;
  } else {
    moedasBase = Math.max(
      5,
      Math.min(80, moedasColetadas + Math.floor(pontuacao / 30))
    );
    xpGanho = Math.max(
      10,
      Math.min(100, 10 + Math.floor(distancia / 25) + moedasColetadas * 2)
    );
  }

  const decaimento = calcularDecaimento(
    estadoAtual.status,
    Date.now(),
    estadoAtual.perfil.fase_vida
  );
  const statusBase = decaimento.mudou ? decaimento.status : estadoAtual.status;

  const novoStatus: StatusPet = {
    ...statusBase,
    fome: clampStatus(statusBase.fome - 4),
    energia: clampStatus(statusBase.energia - 6),
    alegria:
      isCampeonato && campeonatoVencido
        ? 100
        : clampStatus(statusBase.alegria + alegriaDelta),
    higiene: clampStatus(statusBase.higiene - 3),
    ultima_atualizacao: new Date().toISOString(),
  };

  const recompensa = aplicarRecompensaNoPerfil(
    estadoAtual.perfil,
    xpGanho,
    moedasBase
  );

  await salvarEstadoPet(recompensa.novoPerfil, novoStatus);
  const check = await verificarEDesbloquearConquistasNoBanco(jogadorId, {
    pilotoIntocavel: semPerderCoracao,
  });
  const [recordeAtualizado, inventarioAtualizado] = await Promise.all([
    buscarRecordeCorrida(jogadorId),
    isCampeonato && campeonatoVencido
      ? buscarInventario(jogadorId)
      : Promise.resolve(check.estado?.inventario ?? estadoAtual.inventario),
  ]);

  let reacao = `🏎️ Que corrida incrível! ${estadoAtual.perfil.nome_pet} fez ${pontuacao} pts e ganhou +${recompensa.totalMoedasGanhas} moedas e +${xpGanho} XP!`;
  if (isCampeonato && campeonatoVencido) {
    reacao = `🏆 CAMPEÃO DAS 4 ESTAÇÕES! ${estadoAtual.perfil.nome_pet} venceu a Copa e ganhou a Taça Especial + ${recompensa.totalMoedasGanhas} 🪙 + ${xpGanho} XP!`;
  } else if (isCampeonato) {
    reacao = `🏁 Quase lá! ${estadoAtual.perfil.nome_pet} chegou até a Etapa ${etapaAlcancada}/4 e levou +${recompensa.totalMoedasGanhas} moedas e +${xpGanho} XP!`;
  } else if (novoRecorde) {
    reacao = `🏆 NOVO RECORDE na pista! ${estadoAtual.perfil.nome_pet} brilhou com ${pontuacao} pts (+${recompensa.totalMoedasGanhas} 🪙 e +${xpGanho} XP)!`;
  } else if (recompensa.subiuNivel) {
    reacao = `🎉 UAU! Depois da corrida, ${estadoAtual.perfil.nome_pet} subiu para o Nível ${recompensa.novoPerfil.nivel}!`;
  }

  return {
    ok: true,
    estado: check.estado ?? {
      perfil: recompensa.novoPerfil,
      status: novoStatus,
      missoes: estadoAtual.missoes,
      inventario: inventarioAtualizado,
      recordeCorrida: recordeAtualizado,
    },
    novoRecorde,
    xpGanho,
    moedasGanhas: recompensa.totalMoedasGanhas,
    subiuNivel: recompensa.subiuNivel,
    novasConquistas: check.novasConquistas,
    reacao,
  };
}

export async function abrirBauDiarioNoBanco(jogadorId: string): Promise<
  | {
      ok: true;
      estado: PetGameState;
      diaTrilha: number;
      moedasGanhas: number;
      xpGanho: number;
      alegriaMax: boolean;
      diasSeguidos: number;
      subiuNivel: boolean;
      novasConquistas: CodigoConquistaSecreta[];
      reacao: string;
    }
  | { ok: false; error: string; status: number }
> {
  const estadoAtual = await buscarPetPorJogadorId(jogadorId);
  if (!estadoAtual) {
    return { ok: false, error: "Bichinho não encontrado.", status: 404 };
  }

  const hoje = getDataBrasilHoje();
  const ontem = getDataBrasilOntem();
  const ultimoBau = estadoAtual.perfil.ultimo_bau_data;

  if (ultimoBau === hoje) {
    return {
      ok: false,
      error: "Você já abriu o Baú de hoje! Volte amanhã para mais prêmios.",
      status: 400,
    };
  }

  const novoDiasSeguidos =
    ultimoBau === ontem ? estadoAtual.perfil.dias_seguidos + 1 : 1;
  const diaTrilha = ((novoDiasSeguidos - 1) % 7) + 1;
  const premio = BAU_DIARIO_PREMIOS[diaTrilha - 1];

  const recompensa = aplicarRecompensaNoPerfil(
    estadoAtual.perfil,
    premio.xp,
    premio.moedas
  );

  const novoStatus: StatusPet = {
    ...estadoAtual.status,
    alegria: premio.alegriaMax ? 100 : estadoAtual.status.alegria,
    ultima_atualizacao: new Date().toISOString(),
  };

  const sql = getSql();
  await sql`
    UPDATE perfil_jogador
    SET
      ultimo_bau_data = ${hoje},
      dias_seguidos = ${novoDiasSeguidos},
      nivel = ${recompensa.novoPerfil.nivel},
      xp = ${recompensa.novoPerfil.xp},
      moedas = ${recompensa.novoPerfil.moedas},
      atualizado_em = NOW()
    WHERE id = ${jogadorId}
  `;

  if (premio.alegriaMax) {
    await sql`
      UPDATE status_pet
      SET alegria = 100, ultima_atualizacao = NOW()
      WHERE jogador_id = ${jogadorId}
    `;
  }

  const check = await verificarEDesbloquearConquistasNoBanco(jogadorId);
  const estadoFinal = check.estado ?? {
    ...estadoAtual,
    perfil: {
      ...recompensa.novoPerfil,
      ultimo_bau_data: hoje,
      dias_seguidos: novoDiasSeguidos,
    },
    status: novoStatus,
  };

  const reacao = premio.alegriaMax
    ? `👑 SUPER BAÚ DOURADO! ${estadoAtual.perfil.nome_pet} ganhou +${recompensa.totalMoedasGanhas} moedas e Alegria no máximo!`
    : `🎁 Baú do Dia ${diaTrilha} aberto! +${recompensa.totalMoedasGanhas} moedas${
        premio.xp > 0 ? ` e +${premio.xp} XP` : ""
      }!`;

  return {
    ok: true,
    estado: estadoFinal,
    diaTrilha,
    moedasGanhas: recompensa.totalMoedasGanhas,
    xpGanho: premio.xp,
    alegriaMax: premio.alegriaMax,
    diasSeguidos: novoDiasSeguidos,
    subiuNivel: recompensa.subiuNivel,
    novasConquistas: check.novasConquistas,
    reacao,
  };
}

export async function pintarKartNoBanco(
  jogadorId: string,
  cor: KartCor
): Promise<
  | {
      ok: true;
      estado: PetGameState;
      novasConquistas: CodigoConquistaSecreta[];
      reacao: string;
    }
  | { ok: false; error: string; status: number }
> {
  const corCfg = KART_CORES_CATALOG.find((c) => c.codigo === cor);
  if (!corCfg) {
    return { ok: false, error: "Cor de kart inválida.", status: 400 };
  }

  const sql = getSql();
  const updated = (await sql`
    UPDATE perfil_jogador
    SET kart_cor = ${cor}, atualizado_em = NOW()
    WHERE id = ${jogadorId}
    RETURNING id
  `) as { id: string }[];

  if (updated.length === 0) {
    return { ok: false, error: "Bichinho não encontrado.", status: 404 };
  }

  const check = await verificarEDesbloquearConquistasNoBanco(jogadorId);
  if (!check.estado) {
    return { ok: false, error: "Bichinho não encontrado.", status: 404 };
  }

  return {
    ok: true,
    estado: check.estado,
    novasConquistas: check.novasConquistas,
    reacao: `🎨 Kart pintado de ${corCfg.nome}! Ficou irado!`,
  };
}

export async function melhorarKartNoBanco(
  jogadorId: string,
  tipo: KartMelhoriaTipo
): Promise<
  | {
      ok: true;
      estado: PetGameState;
      novoNivel: number;
      novasConquistas: CodigoConquistaSecreta[];
      reacao: string;
    }
  | { ok: false; error: string; status: number }
> {
  const estadoAtual = await buscarPetPorJogadorId(jogadorId);
  if (!estadoAtual) {
    return { ok: false, error: "Bichinho não encontrado.", status: 404 };
  }

  const nivelAtual = estadoAtual.perfil.kart_melhorias[tipo] ?? 1;
  if (nivelAtual >= MAX_NIVEL_KART) {
    return {
      ok: false,
      error: "Essa melhoria já está no nível máximo (Nível 5)!",
      status: 400,
    };
  }

  const preco = getPrecoMelhoriaKart(nivelAtual);
  const sql = getSql();
  const cobrou = (await sql`
    UPDATE perfil_jogador
    SET moedas = moedas - ${preco}, atualizado_em = NOW()
    WHERE id = ${jogadorId} AND moedas >= ${preco}
    RETURNING moedas
  `) as { moedas: number }[];

  if (cobrou.length === 0) {
    return {
      ok: false,
      error: `Faltam moedinhas! Você precisa de ${preco} moedas.`,
      status: 400,
    };
  }

  const novoNivel = nivelAtual + 1;
  const novasMelhorias: KartMelhorias = {
    ...estadoAtual.perfil.kart_melhorias,
    [tipo]: novoNivel,
  };

  await sql`
    UPDATE perfil_jogador
    SET kart_melhorias = ${JSON.stringify(novasMelhorias)}::jsonb, atualizado_em = NOW()
    WHERE id = ${jogadorId}
  `;

  const check = await verificarEDesbloquearConquistasNoBanco(jogadorId);
  if (!check.estado) {
    return { ok: false, error: "Bichinho não encontrado.", status: 404 };
  }

  return {
    ok: true,
    estado: check.estado,
    novoNivel,
    novasConquistas: check.novasConquistas,
    reacao: `🔧 Melhoria de ${tipo} subiu para o Nível ${novoNivel}!`,
  };
}

export async function salvarResultadoRiverRaidNoBanco(params: {
  jogadorId: string;
  pontuacao: number;
  faseAlcancada: number;
  pontesDestruidas: number;
  alvosAcertados: number;
  estacao: Estacao;
}): Promise<
  | {
      ok: true;
      estado: PetGameState;
      novoRecorde: boolean;
      recordeAtual: number;
      xpGanho: number;
      moedasGanhas: number;
      subiuNivel: boolean;
      novasConquistas: CodigoConquistaSecreta[];
      reacao: string;
    }
  | { ok: false; error: string; status: number }
> {
  const { jogadorId, pontuacao, faseAlcancada, pontesDestruidas, estacao } =
    params;
  const estadoAtual = await buscarPetPorJogadorId(jogadorId);
  if (!estadoAtual) {
    return { ok: false, error: "Bichinho não encontrado.", status: 404 };
  }

  const recordeAnterior = Number(estadoAtual.perfil.recorde_river_raid) || 0;
  const novoRecorde = pontuacao > recordeAnterior && pontuacao > 0;
  const recordeAtual = novoRecorde ? pontuacao : recordeAnterior;

  const sql = getSql();
  if (novoRecorde) {
    await sql`
      UPDATE perfil_jogador
      SET recorde_river_raid = ${recordeAtual}, atualizado_em = NOW()
      WHERE id = ${jogadorId}
    `;
  }

  const moedasBase = Math.max(
    5,
    Math.min(120, Math.floor(pontuacao / 25) + pontesDestruidas * 10)
  );
  const xpGanho = Math.max(
    10,
    Math.min(120, 10 + Math.floor(pontuacao / 20) + pontesDestruidas * 8)
  );

  const decaimento = calcularDecaimento(
    estadoAtual.status,
    Date.now(),
    estadoAtual.perfil.fase_vida
  );
  const statusBase = decaimento.mudou ? decaimento.status : estadoAtual.status;

  const novoStatus: StatusPet = {
    ...statusBase,
    fome: clampStatus(statusBase.fome - 3),
    energia: clampStatus(statusBase.energia - 5),
    alegria: clampStatus(statusBase.alegria + 14),
    higiene: clampStatus(statusBase.higiene - 2),
    ultima_atualizacao: new Date().toISOString(),
  };

  const perfilComRecorde: PerfilJogador = {
    ...estadoAtual.perfil,
    recorde_river_raid: recordeAtual,
  };

  const recompensa = aplicarRecompensaNoPerfil(
    perfilComRecorde,
    xpGanho,
    moedasBase
  );

  await salvarEstadoPet(recompensa.novoPerfil, novoStatus);
  const check = await verificarEDesbloquearConquistasNoBanco(jogadorId);

  const estNome = ESTACOES_CONFIG[estacao]?.nome ?? "Estações";
  let reacao = `✈️ Que voo incrível sobre o rio de ${estNome}! ${estadoAtual.perfil.nome_pet} fez ${pontuacao} pts e ganhou +${recompensa.totalMoedasGanhas} 🪙 e +${xpGanho} XP!`;
  if (novoRecorde) {
    reacao = `🏆 NOVO RECORDE no Voo das Estações! ${estadoAtual.perfil.nome_pet} voou até a Fase ${faseAlcancada} com ${pontuacao} pts (+${recompensa.totalMoedasGanhas} 🪙 e +${xpGanho} XP)!`;
  } else if (recompensa.subiuNivel) {
    reacao = `🎉 UAU! Depois do voo, ${estadoAtual.perfil.nome_pet} subiu para o Nível ${recompensa.novoPerfil.nivel}!`;
  }

  return {
    ok: true,
    estado: check.estado ?? {
      perfil: recompensa.novoPerfil,
      status: novoStatus,
      missoes: estadoAtual.missoes,
      inventario: estadoAtual.inventario,
      recordeCorrida: estadoAtual.recordeCorrida,
    },
    novoRecorde,
    recordeAtual,
    xpGanho,
    moedasGanhas: recompensa.totalMoedasGanhas,
    subiuNivel: recompensa.subiuNivel,
    novasConquistas: check.novasConquistas,
    reacao,
  };
}
