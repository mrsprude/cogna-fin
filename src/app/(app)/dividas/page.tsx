"use client";

// Rota /dividas: só monta as peças. As regras ficam em src/domain e
// src/application; os formulários em src/presentation/dividas.

import { useMemo, useState } from "react";
import { totalEmAberto } from "@/domain/divida";
import { SupabaseDividaRepository } from "@/infrastructure/repositorios/dividaRepository";
import { SupabaseEspacoRepository } from "@/infrastructure/repositorios/espacoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { CartaoDivida } from "@/presentation/dividas/CartaoDivida";
import { FormNovaDivida } from "@/presentation/dividas/FormNovaDivida";
import { useDividas } from "@/presentation/dividas/useDividas";
import { brlCentavos } from "@/presentation/format";
import { useEspaco } from "@/presentation/useEspaco";

export default function DividasPage() {
  const { repo, espacoRepo } = useMemo(() => {
    const db = createClient();
    return { repo: new SupabaseDividaRepository(db), espacoRepo: new SupabaseEspacoRepository(db) };
  }, []);
  const { espacoId } = useEspaco(espacoRepo);
  const { dividas, erro, cadastrar, renegociar, pagar } = useDividas(repo, espacoId);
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
