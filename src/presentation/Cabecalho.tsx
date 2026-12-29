"use client";

// Topo das telas: título grande e, se a tela tiver um cadastro, o botão + que
// abre e fecha o formulário.

import { Icone } from "./Icone";

type Props = { titulo: string; novo?: { rotulo: string; aberto: boolean; onAlternar: () => void } };

export function Cabecalho({ titulo, novo }: Props) {
  return (
    <header className="topo">
      <h1>{titulo}</h1>
      {novo && (
        <button
          type="button"
          className="redondo"
          aria-expanded={novo.aberto}
          aria-label={novo.aberto ? `Fechar: ${novo.rotulo}` : novo.rotulo}
          onClick={novo.onAlternar}
        >
          <Icone nome={novo.aberto ? "fechar" : "adicionar"} tamanho={22} />
        </button>
      )}
    </header>
  );
}
