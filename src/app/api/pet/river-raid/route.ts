import { NextRequest } from "next/server";
import { salvarResultadoRiverRaidNoBanco } from "@/lib/db";
import { ESTACOES_LISTA, type Estacao } from "@/lib/game";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      id?: unknown;
      pontuacao?: unknown;
      faseAlcancada?: unknown;
      pontesDestruidas?: unknown;
      alvosAcertados?: unknown;
      estacao?: unknown;
    };

    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id || !UUID_REGEX.test(id)) {
      return Response.json(
        { error: "Identificador do jogador inválido." },
        { status: 400 }
      );
    }

    const pontuacao =
      typeof body.pontuacao === "number" && Number.isFinite(body.pontuacao)
        ? Math.max(0, Math.min(999999, Math.round(body.pontuacao)))
        : 0;

    const faseAlcancada =
      typeof body.faseAlcancada === "number" &&
      Number.isFinite(body.faseAlcancada)
        ? Math.max(1, Math.min(999, Math.round(body.faseAlcancada)))
        : 1;

    const pontesDestruidas =
      typeof body.pontesDestruidas === "number" &&
      Number.isFinite(body.pontesDestruidas)
        ? Math.max(0, Math.min(500, Math.round(body.pontesDestruidas)))
        : 0;

    const alvosAcertados =
      typeof body.alvosAcertados === "number" &&
      Number.isFinite(body.alvosAcertados)
        ? Math.max(0, Math.min(9999, Math.round(body.alvosAcertados)))
        : 0;

    const estacao: Estacao = ESTACOES_LISTA.includes(body.estacao as Estacao)
      ? (body.estacao as Estacao)
      : "primavera";

    const resultado = await salvarResultadoRiverRaidNoBanco({
      jogadorId: id,
      pontuacao,
      faseAlcancada,
      pontesDestruidas,
      alvosAcertados,
      estacao,
    });

    if (!resultado.ok) {
      return Response.json(
        { error: resultado.error },
        { status: resultado.status }
      );
    }

    return Response.json({
      perfil: resultado.estado.perfil,
      status: resultado.estado.status,
      missoes: resultado.estado.missoes,
      inventario: resultado.estado.inventario,
      recordeCorrida: resultado.estado.recordeCorrida,
      novoRecorde: resultado.novoRecorde,
      recordeAtual: resultado.recordeAtual,
      xpGanho: resultado.xpGanho,
      moedasGanhas: resultado.moedasGanhas,
      subiuNivel: resultado.subiuNivel,
      novasConquistas: resultado.novasConquistas,
      reacao: resultado.reacao,
    });
  } catch (error) {
    console.error("Erro ao salvar resultado do Voo das Estações:", error);
    return Response.json(
      { error: "Não foi possível salvar o resultado do voo agora." },
      { status: 500 }
    );
  }
}
