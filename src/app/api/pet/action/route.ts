import { NextRequest } from "next/server";
import {
  atualizarEstacaoPet,
  buscarPetPorJogadorId,
  salvarEstadoPet,
} from "@/lib/db";
import {
  aplicarAcaoNoEstado,
  calcularDecaimento,
  ESTACOES_CONFIG,
  type AcaoPet,
  type Estacao,
} from "@/lib/game";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ACOES_VALIDAS: AcaoPet[] = ["alimentar", "brincar", "dormir", "banho"];
const ESTACOES_VALIDAS: Estacao[] = [
  "primavera",
  "verao",
  "outono",
  "inverno",
];

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      id?: unknown;
      acao?: unknown;
      estacao?: unknown;
    };

    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id || !UUID_REGEX.test(id)) {
      return Response.json(
        { error: "Identificador do jogador inválido." },
        { status: 400 }
      );
    }

    const estadoAtual = await buscarPetPorJogadorId(id);
    if (!estadoAtual) {
      return Response.json(
        { error: "Bichinho não encontrado." },
        { status: 404 }
      );
    }

    // Handle season change when requested
    if (typeof body.estacao === "string") {
      const novaEstacao = body.estacao as Estacao;
      if (!ESTACOES_VALIDAS.includes(novaEstacao)) {
        return Response.json(
          { error: "Estação inválida." },
          { status: 400 }
        );
      }

      await atualizarEstacaoPet(id, novaEstacao);
      const info = ESTACOES_CONFIG[novaEstacao];
      return Response.json({
        perfil: {
          ...estadoAtual.perfil,
          estacao_atual: novaEstacao,
        },
        status: estadoAtual.status,
        missoes: estadoAtual.missoes,
        inventario: estadoAtual.inventario,
        reacao: `${info.emoji} Agora é ${info.nome}! ${info.frase}`,
        xpGanho: 0,
        moedasGanhas: 0,
        subiuNivel: false,
      });
    }

    const acao = body.acao as AcaoPet;
    if (!ACOES_VALIDAS.includes(acao)) {
      return Response.json(
        { error: "Ação inválida." },
        { status: 400 }
      );
    }

    const decaimento = calcularDecaimento(estadoAtual.status);
    const statusBase = decaimento.mudou ? decaimento.status : estadoAtual.status;

    const resultado = aplicarAcaoNoEstado(estadoAtual.perfil, statusBase, acao);
    await salvarEstadoPet(resultado.novoPerfil, resultado.novoStatus);

    return Response.json({
      perfil: resultado.novoPerfil,
      status: resultado.novoStatus,
      missoes: estadoAtual.missoes,
      inventario: estadoAtual.inventario,
      reacao: resultado.reacao,
      xpGanho: resultado.xpGanho,
      moedasGanhas: resultado.moedasGanhas,
      subiuNivel: resultado.subiuNivel,
    });
  } catch (error) {
    console.error("Erro ao executar ação do pet:", error);
    return Response.json(
      { error: "Não foi possível atualizar o bichinho agora." },
      { status: 500 }
    );
  }
}
