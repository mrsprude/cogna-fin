"use client";

// Rota /mesadas: quanto cada pessoa já gastou da própria mesada no mês.
// As regras ficam em src/domain e src/application; a tela em src/presentation/mesadas.

import { useMemo } from "react";
import { SupabaseEspacoRepository } from "@/infrastructure/repositorios/espacoRepository";
import { SupabaseLancamentoRepository } from "@/infrastructure/repositorios/lancamentoRepository";
import { SupabaseMesadaRepository } from "@/infrastructure/repositorios/mesadaRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { MESES } from "@/presentation/format";
import { CartaoMesada } from "@/presentation/mesadas/CartaoMesada";
import { FormMesada } from "@/presentation/mesadas/FormMesada";
import { type RepositoriosMesadas, useMesadas } from "@/presentation/mesadas/useMesadas";
import { useEspaco } from "@/presentation/useEspaco";

export default function MesadasPage() {
  const { repos, espacoRepo } = useMemo(() => {
    const db = createClient();
    const repos: RepositoriosMesadas = { mesadas: new SupabaseMesadaRepository(db), lancamentos: new SupabaseLancamentoRepository(db) };
    return { repos, espacoRepo: new SupabaseEspacoRepository(db) };
  }, []);
  const { espacoId } = useEspaco(espacoRepo);
  const { mes, setMes, mesadas, lancamentos, erro, criar, editar, definirAtiva, remover } = useMesadas(repos, espacoId);

  return (
    <>
      <h1>Mesadas</h1>
      <p className="muted">
        Cada pessoa tem um valor por mês para gastar como quiser. Ao lançar uma despesa no Painel, escolha em
        &quot;Saiu da mesada de&quot;. Esses gastos continuam contando nas despesas do Painel. A sobra não passa para o
        mês seguinte.
      </p>
      <div className="row filtros">
        <label>
          Ano
          <input type="number" value={mes.ano} onChange={(e) => setMes({ ...mes, ano: Number(e.target.value) })} style={{ width: 90 }} />
        </label>
        <label>
          Mês
          <select value={mes.mes} onChange={(e) => setMes({ ...mes, mes: Number(e.target.value) })}>
            {MESES.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      {erro && <p className="error">{erro}</p>}

      {mesadas === null && <p className="muted">Carregando…</p>}
      {mesadas?.length === 0 && <p className="muted">Nenhuma mesada ainda. Cadastre a primeira abaixo.</p>}
      {mesadas?.map((m) => (
        <CartaoMesada
          key={m.id}
          mesada={m}
          lancamentosDoMes={lancamentos}
          onEditar={editar}
          onDefinirAtiva={definirAtiva}
          onRemover={remover}
        />
      ))}

      <div className="card">
        <h2>Nova mesada</h2>
        <FormMesada rotuloBotao="Criar mesada" onSalvar={criar} />
      </div>
    </>
  );
}
