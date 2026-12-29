"use client";

// Rota /mesadas: quanto cada pessoa já gastou da própria mesada no mês.
// As regras ficam em src/domain e src/application; a tela em src/presentation/mesadas.

import { useMemo, useState } from "react";
import { SupabaseEspacoRepository } from "@/infrastructure/repositorios/espacoRepository";
import { SupabaseLancamentoRepository } from "@/infrastructure/repositorios/lancamentoRepository";
import { SupabaseMesadaRepository } from "@/infrastructure/repositorios/mesadaRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { Cabecalho } from "@/presentation/Cabecalho";
import { CartoesResumo } from "@/presentation/CartoesResumo";
import { EstadoDaLista } from "@/presentation/EstadoDaLista";
import { MESES_POR_EXTENSO } from "@/presentation/format";
import { CartaoMesada } from "@/presentation/mesadas/CartaoMesada";
import { FormMesada } from "@/presentation/mesadas/FormMesada";
import { cartoesDasMesadas } from "@/presentation/mesadas/resumo";
import { type RepositoriosMesadas, useMesadas } from "@/presentation/mesadas/useMesadas";
import { useEspaco } from "@/presentation/useEspaco";

export default function MesadasPage() {
  const { repos, espacoRepo } = useMemo(() => {
    const db = createClient();
    const repos: RepositoriosMesadas = { mesadas: new SupabaseMesadaRepository(db), lancamentos: new SupabaseLancamentoRepository(db) };
    return { repos, espacoRepo: new SupabaseEspacoRepository(db) };
  }, []);
  const { espacoId } = useEspaco(espacoRepo);
  const [criando, setCriando] = useState(false);
  const { mes, setMes, mesadas, lancamentos, erro, criar, editar, definirAtiva, remover } = useMesadas(repos, espacoId);

  return (
    <>
      <Cabecalho titulo="Mesadas" novo={{ rotulo: "Nova mesada", aberto: criando, onAlternar: () => setCriando(!criando) }} />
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
            {MESES_POR_EXTENSO.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      {erro && <p className="error" role="alert">{erro}</p>}

      {criando && (
        <div className="card">
          <h2>Nova mesada</h2>
          <FormMesada
            rotuloBotao="Criar mesada"
            onSalvar={async (entrada) => {
              const r = await criar(entrada);
              if (r.ok) setCriando(false);
              return r;
            }}
          />
        </div>
      )}
      <EstadoDaLista
        lista={mesadas}
        falhou={erro !== null}
        oQue="as mesadas"
        vazio="Nenhuma mesada ainda."
        acao={{ rotulo: "Nova mesada", onClick: () => setCriando(true) }}
      />
      <CartoesResumo rotulo="Saldo das mesadas" cartoes={cartoesDasMesadas(mesadas ?? [], lancamentos)} />

      <div className="lista-cartoes">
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
      </div>
    </>
  );
}
