"use client";

// Rota /dividas: só monta as peças. As regras ficam em src/domain e
// src/application; os formulários em src/presentation/dividas.

import { useMemo, useState } from "react";
import { progressoDasDividas } from "@/domain/divida";
import { SupabaseDividaRepository } from "@/infrastructure/repositorios/dividaRepository";
import { SupabaseEspacoRepository } from "@/infrastructure/repositorios/espacoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { Cabecalho } from "@/presentation/Cabecalho";
import { CartoesResumo } from "@/presentation/CartoesResumo";
import { CartaoDivida } from "@/presentation/dividas/CartaoDivida";
import { FormNovaDivida } from "@/presentation/dividas/FormNovaDivida";
import { cartoesDasDividas } from "@/presentation/dividas/resumo";
import { useDividas } from "@/presentation/dividas/useDividas";
import { EstadoDaLista } from "@/presentation/EstadoDaLista";
import { brlCentavos } from "@/presentation/format";
import { Anel } from "@/presentation/graficos/Anel";
import { useEspaco } from "@/presentation/useEspaco";

export default function DividasPage() {
  const { repo, espacoRepo } = useMemo(() => {
    const db = createClient();
    return { repo: new SupabaseDividaRepository(db), espacoRepo: new SupabaseEspacoRepository(db) };
  }, []);
  const { espacoId } = useEspaco(espacoRepo);
  const { dividas, erro, cadastrar, renegociar, pagar, editar, remover, desfazer, desmarcar } = useDividas(repo, espacoId);
  const progresso = progressoDasDividas(dividas ?? []);
  const [cadastrando, setCadastrando] = useState(false);
  const [renegociandoId, setRenegociandoId] = useState<string | null>(null);

  return (
    <>
      <Cabecalho titulo="Dívidas" novo={{ rotulo: "Cadastrar dívida", aberto: cadastrando, onAlternar: () => setCadastrando(!cadastrando) }} />
      {erro && <p className="error" role="alert">{erro}</p>}

      {cadastrando && <FormNovaDivida onCadastrar={cadastrar} onPronto={() => setCadastrando(false)} />}
      <EstadoDaLista
        lista={dividas}
        falhou={erro !== null}
        oQue="as dívidas"
        vazio="Nenhuma dívida cadastrada."
        acao={{ rotulo: "Cadastrar dívida", onClick: () => setCadastrando(true) }}
      />
      <CartoesResumo rotulo="Dívidas em aberto" cartoes={cartoesDasDividas(dividas ?? [])} />

      {dividas && dividas.length > 0 && <div className="card">
        <Anel
          titulo="Quanto já foi pago"
          fracao={progresso.pago + progresso.aPagar > 0 ? progresso.pago / (progresso.pago + progresso.aPagar) : 0}
          legenda={
            <>
              Já pago: <strong>{brlCentavos(progresso.pago)}</strong>
              <br />
              Ainda a pagar (considerando renegociações): <strong>{brlCentavos(progresso.aPagar)}</strong>
            </>
          }
        />
      </div>}

      <div className="lista-cartoes">
      {dividas?.map((d) => (
        <CartaoDivida
          key={d.id}
          divida={d}
          renegociando={renegociandoId === d.id}
          onAbrirRenegociacao={() => setRenegociandoId(d.id)}
          onFecharRenegociacao={() => setRenegociandoId(null)}
          onRenegociar={renegociar}
          onPagar={pagar}
          onEditar={editar}
          onRemover={remover}
          onDesfazer={desfazer}
          onDesmarcar={desmarcar}
        />
      ))}
      </div>

      <p className="muted" style={{ fontSize: ".85rem" }}>
        As parcelas aparecem automaticamente nas despesas do mês de vencimento, no Painel.
      </p>
    </>
  );
}
