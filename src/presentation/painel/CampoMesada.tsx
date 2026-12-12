"use client";

// Campo "Saiu da mesada de" (só para despesas). Mostra as mesadas ativas e,
// ao editar, também a mesada já escolhida mesmo que esteja pausada.

import type { Mesada } from "@/domain/mesada";

type Props = { mesadas: Mesada[]; valor: string; onMudar: (id: string) => void };

export function CampoMesada({ mesadas, valor, onMudar }: Props) {
  const opcoes = mesadas.filter((m) => m.ativa || m.id === valor);
  if (opcoes.length === 0) return null;
  return (
    <label>
      Saiu da mesada de
      <select value={valor} onChange={(e) => onMudar(e.target.value)}>
        <option value="">Ninguém (gasto do casal)</option>
        {opcoes.map((m) => (
          <option key={m.id} value={m.id}>{m.pessoa}{m.ativa ? "" : " (pausada)"}</option>
        ))}
      </select>
    </label>
  );
}
