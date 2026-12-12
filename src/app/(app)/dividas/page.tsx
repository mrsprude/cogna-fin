"use client";

// Rota /dividas: só monta as peças. As regras ficam em src/domain e
// src/application; os formulários em src/presentation/dividas.

import { useMemo, useState } from "react";
import { progressoDasDividas } from "@/domain/divida";
import { SupabaseDividaRepository } from "@/infrastructure/repositorios/dividaRepository";
import { SupabaseEspacoRepository } from "@/infrastructure/repositorios/espacoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { CartaoDivida } from "@/presentation/dividas/CartaoDivida";
import { FormNovaDivida } from "@/presentation/dividas/FormNovaDivida";
import { useDividas } from "@/presentation/dividas/useDividas";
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
  const progresso = progressoDasDividas(dividas);
  const [renegociandoId, setRenegociandoId] = useState<string | null>(null);

  return (
    <>
      <h1>Dívidas</h1>
      {erro && <p className="error">{erro}</p>}

      <div className="card">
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
      </div>

      <FormNovaDivida onCadastrar={cadastrar} />

      {dividas.length === 0 && <p className="muted">Nenhuma dívida cadastrada.</p>}

      {dividas.map((d) => (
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

      <p className="muted" style={{ fontSize: ".85rem" }}>
        As parcelas aparecem automaticamente nas despesas do mês de vencimento, no Painel.
      </p>
    </>
  );
}
