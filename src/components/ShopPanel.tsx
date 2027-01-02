"use client";

import React, { useState } from "react";
import {
  Check,
  Coins,
  Cookie,
  ShoppingBag,
  Shirt,
  Sparkles,
  Utensils,
  Wrench,
} from "lucide-react";
import {
  ACESSORIOS_CATALOG,
  COMIDAS_CATALOG,
  type CodigoAcessorio,
  type CodigoComida,
  type ItemInventario,
} from "@/lib/game";
import { AccessorySvgPreview } from "./PetSvg";

interface ShopPanelProps {
  moedas: number;
  nomePet: string;
  inventario: ItemInventario[];
  ocupado: boolean;
  onComprar: (codigoItem: string) => Promise<void>;
  onAlternarAcessorio: (
    codigo: CodigoAcessorio,
    equipar: boolean
  ) => Promise<void>;
  onUsarComida: (codigo: CodigoComida) => Promise<void>;
  onAbrirOficina?: () => void;
}

export function ShopPanel({
  moedas,
  nomePet,
  inventario,
  ocupado,
  onComprar,
  onAlternarAcessorio,
  onUsarComida,
  onAbrirOficina,
}: ShopPanelProps) {
  const [secao, setSecao] = useState<"acessorios" | "comidas">("acessorios");

  const getItemInv = (codigo: string) =>
    inventario.find((i) => i.codigo_item === codigo);

  const totalComidasMochila = COMIDAS_CATALOG.reduce((acc, c) => {
    const inv = getItemInv(c.codigo);
    return acc + (inv ? inv.quantidade : 0);
  }, 0);

  const totalAcessorios = ACESSORIOS_CATALOG.filter((a) => {
    const inv = getItemInv(a.codigo);
    return inv && inv.quantidade > 0;
  }).length;

  return (
    <section className="bg-white/95 backdrop-blur-md rounded-3xl border-4 border-white shadow-[0_12px_32px_rgba(15,23,42,0.1)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-amber-500" />
            <span>Lojinha do {nomePet}</span>
          </h2>
          <p className="text-xs font-bold text-slate-500">
            Use suas moedinhas para deixar o {nomePet} super estiloso e bem alimentado!
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 bg-amber-100 border-2 border-amber-300 rounded-2xl px-3 py-1.5">
          <Coins className="w-4 h-4 text-amber-500 fill-amber-300" />
          <span className="font-display font-bold text-sm text-amber-900">
            {moedas} moedas
          </span>
        </div>
      </div>

      {/* Sub-tabs: Acessórios vs Comidinhas Especiais */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setSecao("acessorios")}
          className={`rounded-2xl py-2.5 px-3 font-display font-bold text-sm flex items-center justify-center gap-2 border-2 transition cursor-pointer ${
            secao === "acessorios"
              ? "bg-gradient-to-r from-sky-500 to-indigo-500 text-white border-indigo-600 shadow-sm"
              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-white"
          }`}
        >
          <Shirt className="w-4 h-4" />
          <span>Acessórios</span>
          <span
            className={`text-[11px] px-2 py-0.5 rounded-full font-extrabold ${
              secao === "acessorios"
                ? "bg-white/25 text-white"
                : "bg-sky-100 text-sky-700"
            }`}
          >
            {totalAcessorios}/{ACESSORIOS_CATALOG.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSecao("comidas")}
          className={`rounded-2xl py-2.5 px-3 font-display font-bold text-sm flex items-center justify-center gap-2 border-2 transition cursor-pointer ${
            secao === "comidas"
              ? "bg-gradient-to-r from-orange-400 to-amber-500 text-white border-amber-600 shadow-sm"
              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-white"
          }`}
        >
          <Cookie className="w-4 h-4" />
          <span>Comidinhas</span>
          <span
            className={`text-[11px] px-2 py-0.5 rounded-full font-extrabold ${
              secao === "comidas"
                ? "bg-white/25 text-white"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {totalComidasMochila} na mochila
          </span>
        </button>
      </div>

      {secao === "acessorios" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ACESSORIOS_CATALOG.map((ac) => {
            const inv = getItemInv(ac.codigo);
            const possui = Boolean(inv && inv.quantidade > 0);
            const equipado = Boolean(possui && inv?.equipado);
            const podeComprar = moedas >= ac.preco;

            return (
              <div
                key={ac.codigo}
                className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-3 transition ${
                  equipado
                    ? "bg-sky-50/90 border-sky-400 shadow-sm"
                    : possui
                    ? "bg-emerald-50/60 border-emerald-200"
                    : "bg-slate-50/80 border-slate-200"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-white border-2 border-slate-100 shadow-sm flex items-center justify-center p-1.5 shrink-0">
                    <AccessorySvgPreview
                      codigo={ac.codigo}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1 flex-wrap">
                      <span className="text-[11px] font-extrabold bg-white px-2 py-0.5 rounded-full border border-slate-200 text-slate-600">
                        {ac.etiqueta}
                      </span>
                      {equipado && (
                        <span className="text-[11px] font-extrabold bg-sky-500 text-white px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Usando
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-base text-slate-800 mt-1 leading-tight">
                      {ac.nome}
                    </h3>
                    <p className="text-xs font-semibold text-slate-500 mt-0.5 leading-snug">
                      {ac.descricao}
                    </p>
                  </div>
                </div>

                {possui ? (
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => onAlternarAcessorio(ac.codigo, !equipado)}
                    className={`w-full rounded-xl py-2 px-3 font-display font-bold text-sm border-b-4 active:border-b-0 active:translate-y-0.5 transition cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-1.5 ${
                      equipado
                        ? "bg-rose-100 hover:bg-rose-200 text-rose-700 border-rose-300"
                        : "bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-700"
                    }`}
                  >
                    {equipado ? (
                      <span>Desequipar</span>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Equipar no {nomePet}</span>
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={ocupado || !podeComprar}
                    onClick={() => onComprar(ac.codigo)}
                    className={`w-full rounded-xl py-2 px-3 font-display font-bold text-sm border-b-4 transition inline-flex items-center justify-center gap-1.5 ${
                      podeComprar
                        ? "bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white border-orange-700 active:border-b-0 active:translate-y-0.5 cursor-pointer shadow-sm"
                        : "bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed"
                    }`}
                  >
                    <Coins className="w-4 h-4" />
                    <span>
                      {podeComprar
                        ? `Comprar por ${ac.preco} 🪙`
                        : `Faltam ${ac.preco - moedas} 🪙 (${ac.preco})`}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {COMIDAS_CATALOG.map((comida) => {
            const inv = getItemInv(comida.codigo);
            const qtd = inv ? inv.quantidade : 0;
            const podeComprar = moedas >= comida.preco;

            return (
              <div
                key={comida.codigo}
                className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-3 transition ${
                  qtd > 0
                    ? "bg-amber-50/75 border-amber-200"
                    : "bg-slate-50/80 border-slate-200"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-white border-2 border-amber-100 shadow-sm flex items-center justify-center text-3xl shrink-0">
                    {comida.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="font-display font-bold text-base text-slate-800 leading-tight">
                        {comida.nome}
                      </h3>
                      {qtd > 0 && (
                        <span className="text-[11px] font-extrabold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full shrink-0">
                          {qtd}x na mochila
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-500 mt-0.5 leading-snug">
                      {comida.descricao}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      <span className="text-[10px] font-extrabold bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
                        +{comida.efeitos.fome} Fome
                      </span>
                      {comida.efeitos.energia > 0 && (
                        <span className="text-[10px] font-extrabold bg-yellow-100 text-amber-700 px-2 py-0.5 rounded-full">
                          +{comida.efeitos.energia} Energia
                        </span>
                      )}
                      <span className="text-[10px] font-extrabold bg-pink-100 text-pink-700 px-2 py-0.5 rounded-full">
                        +{comida.efeitos.alegria} Alegria
                      </span>
                      <span className="text-[10px] font-extrabold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                        +{comida.efeitos.xp} XP
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={ocupado || !podeComprar}
                    onClick={() => onComprar(comida.codigo)}
                    className={`flex-1 rounded-xl py-2 px-3 font-display font-bold text-xs sm:text-sm border-b-4 transition inline-flex items-center justify-center gap-1 ${
                      podeComprar
                        ? "bg-amber-400 hover:bg-amber-500 text-amber-950 border-amber-600 active:border-b-0 active:translate-y-0.5 cursor-pointer"
                        : "bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed"
                    }`}
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span>Comprar ({comida.preco} 🪙)</span>
                  </button>

                  {qtd > 0 && (
                    <button
                      type="button"
                      disabled={ocupado}
                      onClick={() => onUsarComida(comida.codigo)}
                      className="flex-1 rounded-xl py-2 px-3 font-display font-bold text-xs sm:text-sm bg-emerald-500 hover:bg-emerald-600 text-white border-b-4 border-emerald-700 active:border-b-0 active:translate-y-0.5 transition cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-1"
                    >
                      <Utensils className="w-3.5 h-3.5" />
                      <span>Dar ao Pet</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Shortcut to Oficina de Kart */}
      {onAbrirOficina && (
        <div className="pt-2 border-t border-slate-100">
          <button
            type="button"
            disabled={ocupado}
            onClick={onAbrirOficina}
            className="w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 hover:from-indigo-600 hover:via-violet-600 hover:to-purple-600 text-white rounded-2xl border-b-4 border-indigo-800 active:border-b-0 active:translate-y-[3px] px-4 py-3 shadow-md flex items-center justify-between gap-3 cursor-pointer transition disabled:opacity-60"
          >
            <div className="flex items-center gap-3 min-w-0 text-left">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <Wrench className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm sm:text-base leading-tight">
                  Oficina de Kart
                </p>
                <p className="text-[11px] font-bold text-white/90 truncate">
                  Pintar o kart e melhorar Motor, Pneus e Turbo!
                </p>
              </div>
            </div>
            <span className="shrink-0 bg-white/25 text-white font-display font-bold text-xs px-3 py-1.5 rounded-xl border border-white/30">
              Abrir 🔧
            </span>
          </button>
        </div>
      )}
    </section>
  );
}
