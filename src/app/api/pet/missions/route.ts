import { NextRequest } from "next/server";
import {
  concluirMissaoNoBanco,
  renovarMissoesNoBanco,
} from "@/lib/db";
import {
  ESTACOES_LISTA,
  MISSOES_CATALOG,
  type CodigoMissao,
  type Estacao,
} from "@/lib/game";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const CODIGOS_MISSOES_VALIDOS = new Set<string>(
  MISSOES_CATALOG.map((m) => m.codigo)
);

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      id?: unknown;
      acao?: unknown;
      codigo_missao?: unknown;
      estacao?: unknown;
    };

    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id || !UUID_REGEX.test(id)) {
      return Response.json(
        { error: "Identificador do jogador inválido." },
        { status: 400 }
      );
    }

    if (body.acao === "concluir") {
      const codigo =
        typeof body.codigo_missao === "string" ? body.codigo_missao.trim() : "";
      if (!CODIGOS_MISSOES_VALIDOS.has(codigo)) {
        return Response.json(
          { error: "Missão inválida." },
          { status: 400 }
        );
      }

      const resultado = await concluirMissaoNoBanco(id, codigo as CodigoMissao);
      if (!resultado) {
        return Response.json(
          { error: "Bichinho não encontrado." },
          { status: 404 }
        );
      }

      return Response.json({
        perfil: resultado.estado.perfil,
        status: resultado.estado.status,
        missoes: resultado.estado.missoes,
        inventario: resultado.estado.inventario,
        jaConcluida: resultado.jaConcluida,
        xpGanho: resultado.xpGanho,
        moedasGanhas: resultado.moedasGanhas,
        subiuNivel: resultado.subiuNivel,
        mestreDesbloqueado: resultado.mestreDesbloqueado,
        reacao: resultado.reacao,
      });
    }

    if (body.acao === "renovar") {
      const estacao = body.estacao as Estacao;
      if (!ESTACOES_LISTA.includes(estacao)) {
        return Response.json(
          { error: "Estação inválida." },
          { status: 400 }
        );
      }

      const resultado = await renovarMissoesNoBanco(id, estacao);
      if (!resultado) {
        return Response.json(
          { error: "Bichinho não encontrado." },
          { status: 404 }
        );
      }

      if (!resultado.renovado) {
        return Response.json(
          { error: resultado.reacao },
          { status: 400 }
        );
      }

      return Response.json({
        perfil: resultado.estado.perfil,
        status: resultado.estado.status,
        missoes: resultado.estado.missoes,
        inventario: resultado.estado.inventario,
        moedasGanhas: resultado.moedasGanhas,
        reacao: resultado.reacao,
      });
    }

    return Response.json(
      { error: "Ação de missão inválida." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Erro ao processar missão:", error);
    return Response.json(
      { error: "Não foi possível salvar a missão agora." },
      { status: 500 }
    );
  }
}
