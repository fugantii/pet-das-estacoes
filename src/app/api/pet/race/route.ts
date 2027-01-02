import { NextRequest } from "next/server";
import { salvarResultadoCorridaNoBanco } from "@/lib/db";
import { ESTACOES_LISTA, type Estacao } from "@/lib/game";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      id?: unknown;
      pontuacao?: unknown;
      distancia?: unknown;
      moedasColetadas?: unknown;
      estacao?: unknown;
      modo?: unknown;
      campeonatoVencido?: unknown;
      etapaAlcancada?: unknown;
      semPerderCoracao?: unknown;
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

    const distancia =
      typeof body.distancia === "number" && Number.isFinite(body.distancia)
        ? Math.max(0, Math.min(999999, Math.round(body.distancia)))
        : 0;

    const moedasColetadas =
      typeof body.moedasColetadas === "number" &&
      Number.isFinite(body.moedasColetadas)
        ? Math.max(0, Math.min(1000, Math.round(body.moedasColetadas)))
        : 0;

    const estacao: Estacao = ESTACOES_LISTA.includes(body.estacao as Estacao)
      ? (body.estacao as Estacao)
      : "primavera";

    const modo = body.modo === "campeonato" ? "campeonato" : "livre";
    const campeonatoVencido = body.campeonatoVencido === true;
    const semPerderCoracao = body.semPerderCoracao === true;
    const etapaAlcancada =
      typeof body.etapaAlcancada === "number" && Number.isFinite(body.etapaAlcancada)
        ? Math.max(1, Math.min(4, Math.round(body.etapaAlcancada)))
        : 1;

    const resultado = await salvarResultadoCorridaNoBanco({
      jogadorId: id,
      pontuacao,
      distancia,
      moedasColetadas,
      estacao,
      modo,
      campeonatoVencido,
      etapaAlcancada,
      semPerderCoracao,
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
      xpGanho: resultado.xpGanho,
      moedasGanhas: resultado.moedasGanhas,
      subiuNivel: resultado.subiuNivel,
      novasConquistas: resultado.novasConquistas,
      reacao: resultado.reacao,
    });
  } catch (error) {
    console.error("Erro ao salvar resultado da corrida:", error);
    return Response.json(
      { error: "Não foi possível salvar o resultado da corrida agora." },
      { status: 500 }
    );
  }
}
