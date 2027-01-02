import { NextRequest } from "next/server";
import {
  buscarPetPorJogadorId,
  criarNovoPet,
  salvarEstadoPet,
} from "@/lib/db";
import {
  calcularDecaimento,
  type Estacao,
  type TipoPet,
} from "@/lib/game";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const TIPOS_VALIDOS: TipoPet[] = ["cachorrinho", "gatinho", "dragaozinho"];
const ESTACOES_VALIDAS: Estacao[] = [
  "primavera",
  "verao",
  "outono",
  "inverno",
];

export async function GET(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("id")?.trim();
    if (!id || !UUID_REGEX.test(id)) {
      return Response.json(
        { error: "Identificador do jogador inválido." },
        { status: 400 }
      );
    }

    const estado = await buscarPetPorJogadorId(id);
    if (!estado) {
      return Response.json(
        { error: "Bichinho não encontrado." },
        { status: 404 }
      );
    }

    const decaimento = calcularDecaimento(estado.status);
    if (decaimento.mudou) {
      await salvarEstadoPet(estado.perfil, decaimento.status);
      return Response.json({
        perfil: estado.perfil,
        status: decaimento.status,
        missoes: estado.missoes,
        inventario: estado.inventario,
        recordeCorrida: estado.recordeCorrida,
      });
    }

    return Response.json(estado);
  } catch (error) {
    console.error("Erro ao buscar pet:", error);
    return Response.json(
      { error: "Não foi possível carregar seu bichinho agora." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      nome_jogador?: unknown;
      nome_pet?: unknown;
      tipo_pet?: unknown;
      estacao_atual?: unknown;
    };

    const nomePet =
      typeof body.nome_pet === "string" ? body.nome_pet.trim() : "";
    if (nomePet.length < 1 || nomePet.length > 24) {
      return Response.json(
        { error: "Escolha um nome de 1 a 24 letras para o bichinho!" },
        { status: 400 }
      );
    }

    const tipoPet = body.tipo_pet as TipoPet;
    if (!TIPOS_VALIDOS.includes(tipoPet)) {
      return Response.json(
        { error: "Tipo de bichinho inválido." },
        { status: 400 }
      );
    }

    const nomeJogadorRaw =
      typeof body.nome_jogador === "string" ? body.nome_jogador.trim() : "";
    const nomeJogador = nomeJogadorRaw.slice(0, 24) || "Lucas";

    const estacaoAtual = ESTACOES_VALIDAS.includes(body.estacao_atual as Estacao)
      ? (body.estacao_atual as Estacao)
      : "primavera";

    const novoEstado = await criarNovoPet({
      nomeJogador,
      nomePet,
      tipoPet,
      estacaoAtual,
    });

    return Response.json(novoEstado, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar pet:", error);
    return Response.json(
      { error: "Erro ao salvar seu bichinho no banco de dados." },
      { status: 500 }
    );
  }
}
