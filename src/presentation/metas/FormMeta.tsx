"use client";

// Formulário de meta: serve para criar (vazio) e para editar (preenchido).

import { useState } from "react";
import type { EntradaEditarMeta } from "@/application/editarMeta";
import type { Resultado } from "@/application/resultado";
import { type Meta, NOMES_TIPO_META, TIPOS_META, type TipoMeta } from "@/domain/meta";
import { centavosParaTexto } from "@/presentation/format";

type Props = {
  titulo: string;
  inicial?: Meta;
  rotuloBotao: string;
  onSalvar: (entrada: EntradaEditarMeta) => Promise<Resultado>;
  onCancelar?: () => void;
};

export function FormMeta({ titulo, inicial, rotuloBotao, onSalvar, onCancelar }: Props) {
  const [nome, setNome] = useState(inicial?.titulo ?? "");
  const [tipo, setTipo] = useState<TipoMeta>(inicial?.tipo ?? "savings");
  const [alvo, setAlvo] = useState(inicial?.valorAlvo != null ? centavosParaTexto(inicial.valorAlvo) : "");
  const [prazo, setPrazo] = useState(inicial?.prazo ?? "");
  const [obs, setObs] = useState(inicial?.observacoes ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    const r = await onSalvar({ titulo: nome, tipo, valorAlvo: alvo, prazo, observacoes: obs });
    setSalvando(false);
    if (!r.ok) setErro(r.erro);
    else if (!inicial) {
      setNome("");
      setAlvo("");
      setPrazo("");
      setObs("");
    }
  }

  return (
    <form onSubmit={salvar} className="form-meta">
      {titulo && <h2>{titulo}</h2>}
      <div className="row">
        <label style={{ flex: 2, minWidth: 200 }}>
          Meta
          <input required value={nome} onChange={(e) => setNome(e.target.value)} placeholder="ex.: Reserva de emergência" />
        </label>
        <label>
          Tipo
          <select value={tipo} onChange={(e) => setTipo(e.target.value as TipoMeta)}>
            {TIPOS_META.map((t) => (
              <option key={t} value={t}>{NOMES_TIPO_META[t]}</option>
            ))}
          </select>
        </label>
        <label>
          Valor alvo (R$, opcional)
          <input inputMode="decimal" value={alvo} onChange={(e) => setAlvo(e.target.value)} placeholder="ex.: 10.000,00" style={{ width: 140 }} />
        </label>
        <label>
          Prazo (opcional)
          <input type="date" value={prazo} onChange={(e) => setPrazo(e.target.value)} />
        </label>
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        <label style={{ flex: 1, minWidth: 200 }}>
          Observações (opcional)
          <input value={obs} onChange={(e) => setObs(e.target.value)} placeholder="ex.: guardar R$ 800 por mês" />
        </label>
        <button disabled={salvando}>{salvando ? "Salvando…" : rotuloBotao}</button>
        {onCancelar && (
          <button type="button" className="ghost" onClick={onCancelar} disabled={salvando}>Cancelar</button>
        )}
      </div>
      {erro && <p className="error" style={{ margin: "8px 0 0" }}>{erro}</p>}
    </form>
  );
}
