"use client";

// Rota /metas: metas do ano do casal. As regras ficam em src/domain e
// src/application; a tela em src/presentation/metas.

import { useMemo, useState } from "react";
import { placarDoAno } from "@/domain/meta";
import { SupabaseEspacoRepository } from "@/infrastructure/repositorios/espacoRepository";
import { SupabaseMetaRepository } from "@/infrastructure/repositorios/metaRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { Cabecalho } from "@/presentation/Cabecalho";
import { CartoesResumo } from "@/presentation/CartoesResumo";
import { EstadoDaLista } from "@/presentation/EstadoDaLista";
import { Anel } from "@/presentation/graficos/Anel";
import { CartaoMeta } from "@/presentation/metas/CartaoMeta";
import { FormMeta } from "@/presentation/metas/FormMeta";
import { cartoesDasMetas } from "@/presentation/metas/resumo";
import { useMetas } from "@/presentation/metas/useMetas";
import { useEspaco } from "@/presentation/useEspaco";

export default function MetasPage() {
  const { repo, espacoRepo } = useMemo(() => {
    const db = createClient();
    return { repo: new SupabaseMetaRepository(db), espacoRepo: new SupabaseEspacoRepository(db) };
  }, []);
  const { espacoId } = useEspaco(espacoRepo);
  const [criando, setCriando] = useState(false);
  const { ano, setAno, metas, erro, criar, editar, atualizarValor, mudarStatus, remover } = useMetas(repo, espacoId);
  const placar = placarDoAno(metas ?? []);

  return (
    <>
      <Cabecalho titulo="Metas" novo={{ rotulo: "Nova meta", aberto: criando, onAlternar: () => setCriando(!criando) }} />
      <div className="row filtros">
        <button type="button" className="ghost" onClick={() => setAno(ano - 1)} aria-label="Ano anterior">‹</button>
        <label>
          Ano
          <input type="number" value={ano} onChange={(e) => setAno(Number(e.target.value))} style={{ width: 90 }} />
        </label>
        <button type="button" className="ghost" onClick={() => setAno(ano + 1)} aria-label="Próximo ano">›</button>
      </div>
      {erro && <p className="error" role="alert">{erro}</p>}

      {criando && (
        <div className="card">
          <FormMeta
            titulo={`Nova meta para ${ano}`}
            rotuloBotao="Criar meta"
            onSalvar={async (entrada) => {
              const r = await criar(entrada);
              if (r.ok) setCriando(false);
              return r;
            }}
          />
        </div>
      )}
      <EstadoDaLista
        lista={metas}
        falhou={erro !== null}
        oQue="as metas"
        vazio={`Nenhuma meta para ${ano} ainda. Que tal criar a primeira?`}
        acao={{ rotulo: "Nova meta", onClick: () => setCriando(true) }}
      />
      <CartoesResumo rotulo="Metas em andamento" cartoes={cartoesDasMetas(metas ?? [])} />

      {placar.total > 0 && (
        <div className="card">
          <Anel
            titulo={`Metas de ${ano}`}
            fracao={placar.concluidas / placar.total}
            texto={`${placar.concluidas}/${placar.total}`}
            legenda={
              <>
                {placar.concluidas} de {placar.total} {placar.total === 1 ? "meta concluída" : "metas concluídas"}
                {metas && metas.some((m) => m.status === "dropped") && <><br />As metas de que vocês desistiram não entram na conta.</>}
              </>
            }
          />
        </div>
      )}

      <div className="lista-cartoes">
      {metas?.map((m) => (
        <CartaoMeta
          key={`${m.id}-${m.valorAtual}`}
          meta={m}
          onEditar={editar}
          onAtualizarValor={atualizarValor}
          onMudarStatus={mudarStatus}
          onRemover={remover}
        />
      ))}
      </div>
    </>
  );
}
