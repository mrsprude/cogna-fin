"use client";

// Rota /dividas: só monta as peças. As regras ficam em src/domain e
// src/application; os formulários em src/presentation/dividas.

import { useMemo, useState } from "react";
import { totalEmAberto } from "@/domain/divida";
import { SupabaseDividaRepository } from "@/infrastructure/repositorios/dividaRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { useHousehold } from "@/lib/useHousehold";
import { CartaoDivida } from "@/presentation/dividas/CartaoDivida";
import { FormNovaDivida } from "@/presentation/dividas/FormNovaDivida";
import { useDividas } from "@/presentation/dividas/useDividas";
import { brlCentavos } from "@/presentation/format";

export default function DividasPage() {
  const { householdId } = useHousehold();
  const repo = useMemo(() => new SupabaseDividaRepository(createClient()), []);
  const { dividas, erro, cadastrar, renegociar, pagar } = useDividas(repo, householdId);
  const [renegociandoId, setRenegociandoId] = useState<string | null>(null);

  return (
    <>
      <h1>Dívidas</h1>
      {erro && <p className="error">{erro}</p>}

      <div className="card stat">
        <small>Ainda a pagar (considerando renegociações)</small>
        <strong>{brlCentavos(totalEmAberto(dividas))}</strong>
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
        />
      ))}

      <p className="muted" style={{ fontSize: ".85rem" }}>
        As parcelas aparecem automaticamente nas despesas do mês de vencimento, no Painel.
      </p>
    </>
  );
}
