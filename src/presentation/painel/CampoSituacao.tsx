"use client";

import type { SituacaoLancamento } from "@/domain/lancamento";
import { SITUACOES } from "./situacao";

type Props = { valor: SituacaoLancamento; onMudar: (s: SituacaoLancamento) => void };

export function CampoSituacao({ valor, onMudar }: Props) {
  return (
    <label>
      Situação
      <select value={valor} onChange={(e) => onMudar(e.target.value as SituacaoLancamento)}>
        {SITUACOES.map((s) => <option key={s.valor} value={s.valor}>{s.rotulo}</option>)}
      </select>
    </label>
  );
}
