"use client";

// Rota /investimentos: carteira manual (aportes, resgates e saldos).

import { useMemo } from "react";
import { SupabaseEspacoRepository } from "@/infrastructure/repositorios/espacoRepository";
import { SupabaseInvestimentoRepository } from "@/infrastructure/repositorios/investimentoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { CartaoAtivo } from "@/presentation/investimentos/CartaoAtivo";
import { FormNovoAtivo } from "@/presentation/investimentos/FormNovoAtivo";
import { ResumoCarteira } from "@/presentation/investimentos/ResumoCarteira";
import { useInvestimentos } from "@/presentation/investimentos/useInvestimentos";
import { useEspaco } from "@/presentation/useEspaco";

export default function InvestimentosPage() {
  const { repo, espacoRepo } = useMemo(() => {
    const db = createClient();
    return { repo: new SupabaseInvestimentoRepository(db), espacoRepo: new SupabaseEspacoRepository(db) };
  }, []);
  const { espacoId } = useEspaco(espacoRepo);
  const { ativos, erro, cadastrar, registrar, excluir } = useInvestimentos(repo, espacoId);

  return (
    <>
      <h1>Investimentos</h1>
      <p className="muted">
        Registre aportes, resgates e, de tempos em tempos, o saldo que aparece no app do banco. O
        rendimento é calculado a partir do último saldo. Investimentos não entram nas despesas do Painel.
      </p>
      {erro && <p className="error">{erro}</p>}

      <ResumoCarteira ativos={ativos} />
      <FormNovoAtivo onCadastrar={cadastrar} />

      {ativos.length === 0 && <p className="muted">Nenhum investimento cadastrado.</p>}
      {ativos.map((a) => (
        <CartaoAtivo key={a.id} ativo={a} onRegistrar={registrar} onExcluir={excluir} />
      ))}
    </>
  );
}
