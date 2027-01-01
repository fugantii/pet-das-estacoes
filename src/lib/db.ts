import { neon } from "@neondatabase/serverless";
import {
  aplicarRecompensaNoPerfil,
  BONUS_MESTRE_ESTACAO,
  clampStatus,
  criarMapaMissoesVazio,
  ESTACOES_CONFIG,
  ESTACOES_LISTA,
  getMissaoPorCodigo,
  getMissoesDaEstacao,
  type CodigoMissao,
  type Estacao,
  type PerfilJogador,
  type PetGameState,
  type ProgressoMissoesMapa,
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
  fome: number;
  energia: number;
  alegria: number;
  higiene: number;
  ultima_atualizacao: string | Date;
}

function mapRowToState(
  row: JoinedPetRow,
  missoes: ProgressoMissoesMapa
): PetGameState {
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
    },
    status: {
      fome: Number(row.fome),
      energia: Number(row.energia),
      alegria: Number(row.alegria),
      higiene: Number(row.higiene),
      ultima_atualizacao:
        row.ultima_atualizacao instanceof Date
          ? row.ultima_atualizacao.toISOString()
          : String(row.ultima_atualizacao),
    },
    missoes,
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

export async function buscarPetPorJogadorId(
  jogadorId: string
): Promise<PetGameState | null> {
  const sql = getSql();
  const [rawRows, missoes] = await Promise.all([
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
        s.fome,
        s.energia,
        s.alegria,
        s.higiene,
        s.ultima_atualizacao
      FROM perfil_jogador p
      INNER JOIN status_pet s ON s.jogador_id = p.id
      WHERE p.id = ${jogadorId}
      LIMIT 1
    `,
    buscarProgressoMissoes(jogadorId),
  ]);

  const rows = rawRows as JoinedPetRow[];

  if (rows.length === 0) {
    return null;
  }

  return mapRowToState(rows[0], missoes);
}

export async function criarNovoPet(params: {
  nomeJogador: string;
  nomePet: string;
  tipoPet: TipoPet;
  estacaoAtual?: Estacao;
}): Promise<PetGameState> {
  const sql = getSql();
  const estacao: Estacao = params.estacaoAtual ?? "primavera";

  const perfis = (await sql`
    INSERT INTO perfil_jogador (
      nome_jogador,
      nome_pet,
      tipo_pet,
      nivel,
      xp,
      moedas,
      estacao_atual
    )
    VALUES (
      ${params.nomeJogador},
      ${params.nomePet},
      ${params.tipoPet},
      1,
      0,
      50,
      ${estacao}
    )
    RETURNING
      id,
      nome_jogador,
      nome_pet,
      tipo_pet,
      nivel,
      xp,
      moedas,
      estacao_atual
  `) as PerfilJogador[];

  const perfil = perfis[0];

  const statuses = (await sql`
    INSERT INTO status_pet (
      jogador_id,
      fome,
      energia,
      alegria,
      higiene,
      ultima_atualizacao
    )
    VALUES (
      ${perfil.id},
      80,
      85,
      85,
      90,
      NOW()
    )
    RETURNING
      fome,
      energia,
      alegria,
      higiene,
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
    },
    status: {
      fome: Number(status.fome),
      energia: Number(status.energia),
      alegria: Number(status.alegria),
      higiene: Number(status.higiene),
      ultima_atualizacao:
        (status.ultima_atualizacao as unknown) instanceof Date
          ? (status.ultima_atualizacao as unknown as Date).toISOString()
          : String(status.ultima_atualizacao),
    },
    missoes: criarMapaMissoesVazio(),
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
      ultima_atualizacao = ${status.ultima_atualizacao}::timestamptz
    WHERE jogador_id = ${perfil.id}
  `;
}

export async function atualizarEstacaoPet(
  jogadorId: string,
  estacao: Estacao
): Promise<void> {
  const sql = getSql();
  await sql`
    UPDATE perfil_jogador
    SET estacao_atual = ${estacao}, atualizado_em = NOW()
    WHERE id = ${jogadorId}
  `;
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
  const missoesAtualizadas = await buscarProgressoMissoes(jogadorId);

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
    },
    renovado: true,
    moedasGanhas,
    reacao: `🔄 Missões de ${info.nome} renovadas! Nova rodada liberada (+${moedasGanhas} moedas de incentivo)!`,
  };
}
