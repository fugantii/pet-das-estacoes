import { neon } from "@neondatabase/serverless";
import type {
  Estacao,
  PerfilJogador,
  PetGameState,
  StatusPet,
  TipoPet,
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

function mapRowToState(row: JoinedPetRow): PetGameState {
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
  };
}

export async function buscarPetPorJogadorId(
  jogadorId: string
): Promise<PetGameState | null> {
  const sql = getSql();
  const rows = (await sql`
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
  `) as JoinedPetRow[];

  if (rows.length === 0) {
    return null;
  }

  return mapRowToState(rows[0]);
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
