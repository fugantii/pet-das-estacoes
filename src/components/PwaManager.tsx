"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { Download, PlusSquare, Share, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface PwaContextValue {
  canRenderInstallButton: boolean;
  isIOS: boolean;
  hasNativePrompt: boolean;
  installModalOpen: boolean;
  openInstallAction: () => Promise<void>;
  closeInstallModal: () => void;
}

const PwaContext = createContext<PwaContextValue>({
  canRenderInstallButton: false,
  isIOS: false,
  hasNativePrompt: false,
  installModalOpen: false,
  openInstallAction: async () => {},
  closeInstallModal: () => {},
});

function subscribeStandalone(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", callback);
  window.addEventListener("appinstalled", callback);
  return () => {
    mq.removeEventListener("change", callback);
    window.removeEventListener("appinstalled", callback);
  };
}

function getStandaloneSnapshot() {
  if (typeof window === "undefined") return true;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

function getStandaloneServerSnapshot() {
  return true;
}

function subscribeHydrated() {
  return () => {};
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const isHydrated = useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );
  const isStandalone = useSyncExternalStore(
    subscribeStandalone,
    getStandaloneSnapshot,
    getStandaloneServerSnapshot
  );

  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installedJustNow, setInstalledJustNow] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    let ativo = true;

    Promise.resolve().then(() => {
      if (!ativo) return;
      const ua = navigator.userAgent;
      const iOSDevice =
        /iPad|iPhone|iPod/.test(ua) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      setIsIOS(iOSDevice);
    });

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          // Ignore SW registration failure in unsupported environments
        });
    }

    function handleBeforeInstallPrompt(e: Event) {
      e.preventDefault();
      if (ativo) {
        setDeferredPrompt(e as BeforeInstallPromptEvent);
      }
    }

    function handleAppInstalled() {
      if (ativo) {
        setDeferredPrompt(null);
        setInstalledJustNow(true);
        setInstallModalOpen(false);
      }
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      ativo = false;
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  async function openInstallAction() {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          setInstalledJustNow(true);
          setDeferredPrompt(null);
        }
      } catch {
        setInstallModalOpen(true);
      }
      return;
    }
    setInstallModalOpen(true);
  }

  function closeInstallModal() {
    setInstallModalOpen(false);
  }

  const canRenderInstallButton =
    isHydrated && !isStandalone && !installedJustNow;

  return (
    <PwaContext.Provider
      value={{
        canRenderInstallButton,
        isIOS,
        hasNativePrompt: Boolean(deferredPrompt),
        installModalOpen,
        openInstallAction,
        closeInstallModal,
      }}
    >
      {children}
      {installModalOpen && canRenderInstallButton && (
        <InstallHelpBubble isIOS={isIOS} onClose={closeInstallModal} />
      )}
    </PwaContext.Provider>
  );
}

export function InstallAppButton({ className = "" }: { className?: string }) {
  const { canRenderInstallButton, openInstallAction } = useContext(PwaContext);

  if (!canRenderInstallButton) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => void openInstallAction()}
      className={`select-none inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 border-white bg-sky-500 hover:bg-sky-600 text-white font-display font-bold text-xs sm:text-sm shadow-sm active:scale-95 transition cursor-pointer ${className}`}
      title="Instalar o jogo na tela inicial"
    >
      <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      <span>Instalar App</span>
    </button>
  );
}

function InstallHelpBubble({
  isIOS,
  onClose,
}: {
  isIOS: boolean;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-instalar-pwa"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white rounded-[1.75rem] border-4 border-sky-200 shadow-2xl p-5 space-y-4 select-none animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center shadow-sm shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="titulo-instalar-pwa"
                className="font-display text-lg font-bold text-slate-800 leading-tight"
              >
                Instalar Pet Lucas
              </h2>
              <p className="text-xs font-bold text-slate-500">
                Jogue em tela cheia como um app!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar instruções"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center active:scale-90 transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isIOS ? (
          <div className="space-y-2.5">
            <div className="flex items-center gap-3 bg-sky-50 border-2 border-sky-100 rounded-2xl p-3">
              <div className="w-8 h-8 rounded-xl bg-sky-500 text-white font-display font-bold flex items-center justify-center shrink-0">
                1
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-700 leading-snug">
                Toque no botão{" "}
                <span className="inline-flex items-center gap-1 bg-white px-1.5 py-0.5 rounded-md border border-sky-200 text-sky-700">
                  <Share className="w-3.5 h-3.5" /> Compartilhar
                </span>{" "}
                na barra do Safari.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white font-display font-bold flex items-center justify-center shrink-0">
                2
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-700 leading-snug">
                Toque em{" "}
                <span className="inline-flex items-center gap-1 bg-white px-1.5 py-0.5 rounded-md border border-emerald-200 text-emerald-700">
                  <PlusSquare className="w-3.5 h-3.5" /> Adicionar à Tela de Início
                </span>
                .
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center gap-3 bg-sky-50 border-2 border-sky-100 rounded-2xl p-3">
              <div className="w-8 h-8 rounded-xl bg-sky-500 text-white font-display font-bold flex items-center justify-center shrink-0">
                1
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-700 leading-snug">
                Toque no menu <strong>⋮</strong> (três pontinhos) no canto do
                navegador.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white font-display font-bold flex items-center justify-center shrink-0">
                2
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-700 leading-snug">
                Escolha <strong>&ldquo;Instalar aplicativo&rdquo;</strong> ou{" "}
                <strong>&ldquo;Adicionar à tela inicial&rdquo;</strong>!
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-2xl bg-gradient-to-r from-sky-500 to-emerald-500 text-white font-display font-bold text-sm py-2.5 border-b-4 border-sky-700 active:border-b-0 active:translate-y-0.5 transition cursor-pointer"
        >
          Entendi! 🐾
        </button>
      </div>
    </div>
  );
}
