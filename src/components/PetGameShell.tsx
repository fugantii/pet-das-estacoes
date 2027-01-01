"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { PetGameState } from "@/lib/game";
import { WelcomeScreen } from "./WelcomeScreen";
import { GameDashboard } from "./GameDashboard";

const STORAGE_KEY = "pet_estacoes_jogador_id";

export function PetGameShell() {
  const [estado, setEstado] = useState<PetGameState | null>(null);
  const [carregando, setCarregando] = useState(true);

  const carregarPetPorId = useCallback(async (id: string): Promise<boolean> => {
    try {
      const resp = await fetch(`/api/pet?id=${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      if (!resp.ok) {
        return false;
      }
      const data = (await resp.json()) as PetGameState;
      localStorage.setItem(STORAGE_KEY, data.perfil.id);
      setEstado(data);
      return true;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    let ativo = true;
    async function inicializar() {
      const savedId = localStorage.getItem(STORAGE_KEY);
      if (savedId) {
        const ok = await carregarPetPorId(savedId);
        if (!ok && ativo) {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
      if (ativo) {
        setCarregando(false);
      }
    }
    void inicializar();
    return () => {
      ativo = false;
    };
  }, [carregarPetPorId]);

  function aoCriarPet(novoEstado: PetGameState) {
    localStorage.setItem(STORAGE_KEY, novoEstado.perfil.id);
    setEstado(novoEstado);
  }

  function aoTrocarBichinho() {
    localStorage.removeItem(STORAGE_KEY);
    setEstado(null);
  }

  if (carregando) {
    return (
      <main className="h-[100dvh] w-full overflow-hidden select-none bg-gradient-to-br from-sky-100 via-emerald-50 to-pink-100 flex flex-col items-center justify-center p-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center">
        <div className="bg-white/90 rounded-3xl px-8 py-7 shadow-xl border-4 border-white flex flex-col items-center gap-3">
          <div className="text-5xl animate-bounce">🐾</div>
          <h2 className="font-display text-2xl font-bold text-slate-800">
            Acordando seu bichinho...
          </h2>
          <p className="text-sm font-bold text-slate-500">
            Carregando a casinha das estações
          </p>
        </div>
      </main>
    );
  }

  if (!estado) {
    return (
      <WelcomeScreen
        onPetCriado={aoCriarPet}
        onEntrarComCodigo={carregarPetPorId}
      />
    );
  }

  return (
    <GameDashboard
      estadoInicial={estado}
      onTrocarBichinho={aoTrocarBichinho}
    />
  );
}
