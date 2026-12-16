"use client";

// Registra o service worker e mostra o botão "Instalar app" quando o navegador
// permite (Chrome e Edge no computador e no Android). No iPhone a instalação é
// pelo Safari: Compartilhar → Adicionar à Tela de Início.

import { useEffect, useState } from "react";
import { Icone } from "./Icone";

/** Evento que o Chrome/Edge disparam quando o site pode ser instalado. */
type EventoInstalacao = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

export function InstalarApp() {
  const [evento, setEvento] = useState<EventoInstalacao | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    const aoPoderInstalar = (e: Event) => {
      e.preventDefault(); // guarda o evento para o nosso botão, em vez do aviso automático
      setEvento(e as EventoInstalacao);
    };
    const aoInstalar = () => setEvento(null);
    window.addEventListener("beforeinstallprompt", aoPoderInstalar);
    window.addEventListener("appinstalled", aoInstalar);
    return () => {
      window.removeEventListener("beforeinstallprompt", aoPoderInstalar);
      window.removeEventListener("appinstalled", aoInstalar);
    };
  }, []);

  if (!evento) return null;

  async function instalar() {
    if (!evento) return;
    await evento.prompt();
    await evento.userChoice;
    setEvento(null);
  }

  return (
    <button type="button" className="ghost instalar" onClick={instalar}>
      <Icone nome="instalar" tamanho={16} />
      Instalar app
    </button>
  );
}
