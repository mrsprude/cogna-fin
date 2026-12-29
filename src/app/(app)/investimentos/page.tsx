"use client";

// Rota /investimentos: carteira manual (aportes, resgates e saldos).

import { useMemo, useState } from "react";
import { SupabaseEspacoRepository } from "@/infrastructure/repositorios/espacoRepository";
import { SupabaseInvestimentoRepository } from "@/infrastructure/repositorios/investimentoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { Cabecalho } from "@/presentation/Cabecalho";
import { EstadoDaLista } from "@/presentation/EstadoDaLista";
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
  const [cadastrando, setCadastrando] = useState(false);
  const { ativos, erro, cadastrar, registrar, excluir } = useInvestimentos(repo, espacoId);

  return (
    <>
      <Cabecalho titulo="Investimentos" novo={{ rotulo: "Novo investimento", aberto: cadastrando, onAlternar: () => setCadastrando(!cadastrando) }} />
      <p className="muted">
        Registre aportes, resgates e, de tempos em tempos, o saldo que aparece no app do banco. O
        rendimento é calculado a partir do último saldo. Investimentos não entram nas despesas do Painel.
      </p>
      {erro && <p className="error" role="alert">{erro}</p>}

      {cadastrando && <FormNovoAtivo onCadastrar={cadastrar} onPronto={() => setCadastrando(false)} />}
      <EstadoDaLista
        lista={ativos}
        falhou={erro !== null}
        oQue="os investimentos"
        vazio="Nenhum investimento cadastrado."
        acao={{ rotulo: "Novo investimento", onClick: () => setCadastrando(true) }}
      />
      {ativos && ativos.length > 0 && <ResumoCarteira ativos={ativos} />}
      <div className="lista-cartoes">
        {ativos?.map((a) => (
          <CartaoAtivo key={a.id} ativo={a} onRegistrar={registrar} onExcluir={excluir} />
        ))}
      </div>
    </>
  );
}
