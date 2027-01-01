"use client";

import React, { useState } from "react";
import { Sparkles, Heart, KeyRound } from "lucide-react";
import { InstallAppButton } from "./PwaManager";
import {
  ESTACOES_CONFIG,
  PET_CATALOG,
  type Estacao,
  type PetGameState,
  type TipoPet,
} from "@/lib/game";
import { PetSvg } from "./PetSvg";

interface WelcomeScreenProps {
  onPetCriado: (estado: PetGameState) => void;
  onEntrarComCodigo: (id: string) => Promise<boolean>;
}

const TIPOS_LISTA: TipoPet[] = ["cachorrinho", "gatinho", "dragaozinho"];
const ESTACOES_LISTA: Estacao[] = ["primavera", "verao", "outono", "inverno"];

export function WelcomeScreen({
  onPetCriado,
  onEntrarComCodigo,
}: WelcomeScreenProps) {
  const [tipoSelecionado, setTipoSelecionado] =
    useState<TipoPet>("cachorrinho");
  const [estacaoSelecionada, setEstacaoSelecionada] =
    useState<Estacao>("primavera");
  const [nomePet, setNomePet] = useState("Pipoca");
  const [nomeJogador, setNomeJogador] = useState("Lucas");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [mostrarCodigo, setMostrarCodigo] = useState(false);
  const [codigoExistente, setCodigoExistente] = useState("");

  function aoEscolherTipo(tipo: TipoPet) {
    setTipoSelecionado(tipo);
    const sugestoes = PET_CATALOG[tipo].sugestoesNomes;
    if (
      Object.values(PET_CATALOG).some((item) =>
        item.sugestoesNomes.includes(nomePet)
      ) ||
      !nomePet.trim()
    ) {
      setNomePet(sugestoes[0]);
    }
  }

  async function aoEnviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    const nomeLimpo = nomePet.trim();
    if (!nomeLimpo) {
      setErro("Dê um nome bem legal para o seu bichinho!");
      return;
    }

    setCarregando(true);
    try {
      const resp = await fetch("/api/pet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome_jogador: nomeJogador.trim() || "Lucas",
          nome_pet: nomeLimpo,
          tipo_pet: tipoSelecionado,
          estacao_atual: estacaoSelecionada,
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        setErro(data.error || "Ops! Não consegui salvar o bichinho.");
        return;
      }

      onPetCriado(data as PetGameState);
    } catch {
      setErro("Ops! Verifique a conexão e tente de novo.");
    } finally {
      setCarregando(false);
    }
  }

  async function aoRestaurarCodigo(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    const id = codigoExistente.trim();
    if (!id) {
      setErro("Cole o código do bichinho primeiro.");
      return;
    }
    setCarregando(true);
    const ok = await onEntrarComCodigo(id);
    if (!ok) {
      setErro("Não encontramos nenhum bichinho com esse código.");
    }
    setCarregando(false);
  }

  const estacaoInfo = ESTACOES_CONFIG[estacaoSelecionada];

  return (
    <main
      className={`h-[100dvh] w-full overflow-y-auto overscroll-contain select-none bg-gradient-to-br ${estacaoInfo.gradienteFundo} px-3 sm:px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] flex items-start sm:items-center justify-center`}
    >
      <div className="w-full max-w-3xl bg-white/90 backdrop-blur-md rounded-[2rem] border-4 border-white shadow-[0_20px_50px_rgba(14,116,144,0.15)] p-4 sm:p-8 my-auto">
        {/* Top Install Button Row */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-800 border-2 border-amber-300 px-3 py-1 rounded-full text-xs sm:text-sm font-bold shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Pet das Estações</span>
          </div>
          <InstallAppButton />
        </div>

        {/* Header */}
        <div className="text-center mb-5 sm:mb-6">
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-800 tracking-tight">
            Olá, Lucas! Escolha seu Bichinho
          </h1>
          <p className="text-slate-600 mt-1 text-sm sm:text-lg font-medium">
            Selecione um companheiro mágico e dê um nome para começar a aventura.
          </p>
        </div>

        <form onSubmit={aoEnviar} className="space-y-6">
          {/* Pet Selection Cards */}
          <div>
            <label className="block font-display text-lg font-semibold text-slate-700 mb-3 text-center sm:text-left">
              1. Qual bichinho vai ser seu amigo?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {TIPOS_LISTA.map((tipo) => {
                const info = PET_CATALOG[tipo];
                const ativo = tipoSelecionado === tipo;

                return (
                  <button
                    key={tipo}
                    type="button"
                    onClick={() => aoEscolherTipo(tipo)}
                    className={`group relative rounded-3xl p-4 text-center transition-all duration-200 border-4 cursor-pointer bg-gradient-to-b ${
                      info.corCard
                    } ${
                      ativo
                        ? `${info.corBorda} scale-[1.03] shadow-lg ring-4 ring-white`
                        : "border-white/80 hover:scale-[1.02] opacity-85 hover:opacity-100 shadow-sm"
                    }`}
                  >
                    {ativo && (
                      <span className="absolute -top-3 right-3 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow flex items-center gap-1">
                        <Heart className="w-3 h-3 fill-white" /> Escolhido!
                      </span>
                    )}
                    <div className="flex justify-center">
                      <PetSvg
                        tipo={tipo}
                        animacao={ativo ? "feliz" : "idle"}
                        className="w-32 h-32 sm:w-36 sm:h-36"
                      />
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-800 mt-1">
                      {info.nome}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-snug">
                      {info.descricao}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Name & Player Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
            <div className="sm:col-span-2">
              <label
                htmlFor="nome-pet"
                className="block font-display text-lg font-semibold text-slate-700 mb-2"
              >
                2. Como ele vai se chamar?
              </label>
              <input
                id="nome-pet"
                type="text"
                maxLength={24}
                value={nomePet}
                onChange={(e) => setNomePet(e.target.value)}
                placeholder="Digite o nome do bichinho..."
                className="select-text w-full rounded-2xl border-3 border-sky-200 bg-sky-50/70 px-4 py-3 text-lg font-bold text-slate-800 focus:border-sky-400 focus:bg-white focus:outline-none transition"
              />
              <div className="flex flex-wrap gap-2 mt-2.5">
                <span className="text-xs font-bold text-slate-500 self-center">
                  Ideias:
                </span>
                {PET_CATALOG[tipoSelecionado].sugestoesNomes.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => setNomePet(sug)}
                    className={`text-xs font-bold px-3 py-1 rounded-full border transition cursor-pointer ${
                      nomePet === sug
                        ? "bg-sky-500 text-white border-sky-500"
                        : "bg-white text-slate-600 border-slate-200 hover:border-sky-300"
                    }`}
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="nome-jogador"
                className="block font-display text-lg font-semibold text-slate-700 mb-2"
              >
                Seu nome
              </label>
              <input
                id="nome-jogador"
                type="text"
                maxLength={24}
                value={nomeJogador}
                onChange={(e) => setNomeJogador(e.target.value)}
                placeholder="Lucas"
                className="select-text w-full rounded-2xl border-3 border-sky-200 bg-sky-50/70 px-4 py-3 text-lg font-bold text-slate-800 focus:border-sky-400 focus:bg-white focus:outline-none transition"
              />
            </div>
          </div>

          {/* Season Selector */}
          <div>
            <label className="block font-display text-lg font-semibold text-slate-700 mb-2">
              3. Em qual estação vocês querem começar?
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {ESTACOES_LISTA.map((est) => {
                const cfg = ESTACOES_CONFIG[est];
                const ativa = estacaoSelecionada === est;
                return (
                  <button
                    key={est}
                    type="button"
                    onClick={() => setEstacaoSelecionada(est)}
                    className={`flex items-center justify-center gap-2 rounded-2xl py-2.5 px-3 font-bold text-sm border-2 transition cursor-pointer ${
                      ativa
                        ? "bg-white border-sky-400 text-slate-800 shadow-md scale-[1.02]"
                        : "bg-white/60 border-slate-200 text-slate-600 hover:bg-white"
                    }`}
                  >
                    <span className="text-lg">{cfg.emoji}</span>
                    <span>{cfg.nome}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {erro && (
            <div className="rounded-2xl bg-rose-100 border-2 border-rose-300 px-4 py-3 text-rose-700 font-bold text-center text-sm">
              {erro}
            </div>
          )}

          {/* Big Submit Button */}
          <button
            type="submit"
            disabled={carregando}
            className="w-full rounded-3xl bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-500 hover:from-emerald-500 hover:to-sky-600 text-white font-display text-2xl font-bold py-4 px-6 shadow-[0_6px_0_0_#0f766e] active:shadow-none active:translate-y-1.5 transition-all cursor-pointer disabled:opacity-60"
          >
            {carregando ? "Preparando a casinha..." : "Começar a Brincar! 🚀"}
          </button>
        </form>

        {/* Restore existing pet code option */}
        <div className="mt-6 pt-4 border-t border-slate-200/80 text-center">
          {!mostrarCodigo ? (
            <button
              type="button"
              onClick={() => setMostrarCodigo(true)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-sky-600 transition cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              Já tenho um código de bichinho salvo
            </button>
          ) : (
            <form
              onSubmit={aoRestaurarCodigo}
              className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
            >
              <input
                type="text"
                value={codigoExistente}
                onChange={(e) => setCodigoExistente(e.target.value)}
                placeholder="Cole o código do jogador..."
                className="select-text flex-1 rounded-xl border-2 border-slate-200 px-3 py-2 text-xs font-mono bg-white focus:border-sky-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={carregando}
                className="rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs px-4 py-2 cursor-pointer"
              >
                Carregar
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
