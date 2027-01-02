import { NextRequest } from "next/server";
import {
  alternarAcessorioNoBanco,
  comprarItemNoBanco,
  usarComidaEspecialNoBanco,
} from "@/lib/db";
import {
  ACESSORIOS_CATALOG,
  COMIDAS_CATALOG,
  type CodigoAcessorio,
  type CodigoComida,
} from "@/lib/game";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ACESSORIOS_VALIDOS = new Set<string>(
  ACESSORIOS_CATALOG.map((a) => a.codigo)
);
const COMIDAS_VALIDAS = new Set<string>(COMIDAS_CATALOG.map((c) => c.codigo));

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      id?: unknown;
      acao?: unknown;
      codigo_item?: unknown;
      equipado?: unknown;
    };

    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id || !UUID_REGEX.test(id)) {
      return Response.json(
        { error: "Identificador do jogador inválido." },
        { status: 400 }
      );
    }

    const codigoItem =
      typeof body.codigo_item === "string" ? body.codigo_item.trim() : "";

    if (body.acao === "comprar") {
      if (!ACESSORIOS_VALIDOS.has(codigoItem) && !COMIDAS_VALIDAS.has(codigoItem)) {
        return Response.json(
          { error: "Item inválido para compra." },
          { status: 400 }
        );
      }

      const resultado = await comprarItemNoBanco(id, codigoItem);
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
        categoria: resultado.categoria,
        reacao: resultado.reacao,
      });
    }

    if (body.acao === "equipar") {
      if (!ACESSORIOS_VALIDOS.has(codigoItem)) {
        return Response.json(
          { error: "Acessório inválido." },
          { status: 400 }
        );
      }

      const equipar = Boolean(body.equipado);
      const resultado = await alternarAcessorioNoBanco(
        id,
        codigoItem as CodigoAcessorio,
        equipar
      );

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
        novasConquistas: resultado.novasConquistas,
        reacao: resultado.reacao,
      });
    }

    if (body.acao === "usar_comida") {
      if (!COMIDAS_VALIDAS.has(codigoItem)) {
        return Response.json(
          { error: "Comidinha inválida." },
          { status: 400 }
        );
      }

      const resultado = await usarComidaEspecialNoBanco(
        id,
        codigoItem as CodigoComida
      );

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
        xpGanho: resultado.xpGanho,
        moedasGanhas: resultado.moedasGanhas,
        subiuNivel: resultado.subiuNivel,
        novasConquistas: resultado.novasConquistas,
        reacao: resultado.reacao,
      });
    }

    return Response.json(
      { error: "Ação da lojinha inválida." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Erro na lojinha do pet:", error);
    return Response.json(
      { error: "Não foi possível completar a operação na lojinha." },
      { status: 500 }
    );
  }
}
