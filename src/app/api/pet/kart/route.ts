import { NextRequest } from "next/server";
import {
  melhorarKartNoBanco,
  pintarKartNoBanco,
  verificarEDesbloquearConquistasNoBanco,
} from "@/lib/db";
import {
  KART_CORES_CATALOG,
  KART_MELHORIAS_CATALOG,
  type KartCor,
  type KartMelhoriaTipo,
} from "@/lib/game";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const CORES_VALIDAS = new Set<string>(KART_CORES_CATALOG.map((c) => c.codigo));
const MELHORIAS_VALIDAS = new Set<string>(
  KART_MELHORIAS_CATALOG.map((m) => m.tipo)
);

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      id?: unknown;
      acao?: unknown;
      cor?: unknown;
      tipo?: unknown;
    };

    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id || !UUID_REGEX.test(id)) {
      return Response.json(
        { error: "Identificador do jogador inválido." },
        { status: 400 }
      );
    }

    if (body.acao === "pintar") {
      const cor = typeof body.cor === "string" ? body.cor.trim() : "";
      if (!CORES_VALIDAS.has(cor)) {
        return Response.json(
          { error: "Cor de kart inválida." },
          { status: 400 }
        );
      }
      const res = await pintarKartNoBanco(id, cor as KartCor);
      if (!res.ok) {
        return Response.json({ error: res.error }, { status: res.status });
      }
      return Response.json({
        perfil: res.estado.perfil,
        status: res.estado.status,
        missoes: res.estado.missoes,
        inventario: res.estado.inventario,
        recordeCorrida: res.estado.recordeCorrida,
        novasConquistas: res.novasConquistas,
        reacao: res.reacao,
      });
    }

    if (body.acao === "melhorar") {
      const tipo = typeof body.tipo === "string" ? body.tipo.trim() : "";
      if (!MELHORIAS_VALIDAS.has(tipo)) {
        return Response.json(
          { error: "Melhoria de kart inválida." },
          { status: 400 }
        );
      }
      const res = await melhorarKartNoBanco(id, tipo as KartMelhoriaTipo);
      if (!res.ok) {
        return Response.json({ error: res.error }, { status: res.status });
      }
      return Response.json({
        perfil: res.estado.perfil,
        status: res.estado.status,
        missoes: res.estado.missoes,
        inventario: res.estado.inventario,
        recordeCorrida: res.estado.recordeCorrida,
        novoNivel: res.novoNivel,
        novasConquistas: res.novasConquistas,
        reacao: res.reacao,
      });
    }

    if (body.acao === "piloto_intocavel") {
      const res = await verificarEDesbloquearConquistasNoBanco(id, {
        pilotoIntocavel: true,
      });
      if (!res.estado) {
        return Response.json(
          { error: "Bichinho não encontrado." },
          { status: 404 }
        );
      }
      return Response.json({
        perfil: res.estado.perfil,
        novasConquistas: res.novasConquistas,
      });
    }

    return Response.json(
      { error: "Ação da Oficina de Kart inválida." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Erro na Oficina de Kart:", error);
    return Response.json(
      { error: "Não foi possível atualizar o kart agora." },
      { status: 500 }
    );
  }
}
