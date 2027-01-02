import { NextRequest } from "next/server";
import { abrirBauDiarioNoBanco } from "@/lib/db";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { id?: unknown };
    const id = typeof body.id === "string" ? body.id.trim() : "";

    if (!id || !UUID_REGEX.test(id)) {
      return Response.json(
        { error: "Identificador do jogador inválido." },
        { status: 400 }
      );
    }

    const resultado = await abrirBauDiarioNoBanco(id);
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
      diaTrilha: resultado.diaTrilha,
      moedasGanhas: resultado.moedasGanhas,
      xpGanho: resultado.xpGanho,
      alegriaMax: resultado.alegriaMax,
      diasSeguidos: resultado.diasSeguidos,
      subiuNivel: resultado.subiuNivel,
      novasConquistas: resultado.novasConquistas,
      reacao: resultado.reacao,
    });
  } catch (error) {
    console.error("Erro ao abrir baú diário:", error);
    return Response.json(
      { error: "Não foi possível abrir o baú agora." },
      { status: 500 }
    );
  }
}
