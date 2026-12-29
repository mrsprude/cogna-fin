"use client";

// Rota /categorias: teto mensal de cada categoria de despesa e quanto dele
// já foi usado no mês atual.

import Link from "next/link";
import { useMemo } from "react";
import { usoDosTetos } from "@/domain/resumo";
import { ApiResumoRepository } from "@/infrastructure/api/resumoApi";
import { SupabaseCategoriaRepository } from "@/infrastructure/repositorios/categoriaRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { Cabecalho } from "@/presentation/Cabecalho";
import { LinhaTeto } from "@/presentation/categorias/LinhaTeto";
import { useCategorias } from "@/presentation/categorias/useCategorias";
import { useGastoDoMes } from "@/presentation/categorias/useGastoDoMes";
import { EstadoDaLista } from "@/presentation/EstadoDaLista";
import { brlCentavos, MESES_POR_EXTENSO } from "@/presentation/format";
import { Anel } from "@/presentation/graficos/Anel";

export default function CategoriasPage() {
  const { repo, resumoRepo } = useMemo(() => {
    const db = createClient();
    return { repo: new SupabaseCategoriaRepository(db), resumoRepo: new ApiResumoRepository(db) };
  }, []);
  const { categorias, erro, salvarTeto } = useCategorias(repo);
  const gastos = useGastoDoMes(resumoRepo);
  const uso = gastos ? usoDosTetos(gastos) : null;
  const gastoDe = (nome: string) => gastos?.find((g) => g.nome === nome)?.total ?? 0;

  return (
    <>
      <Cabecalho titulo="Categorias" />
      <p className="muted">
        Defina quanto vocês querem gastar no máximo por mês em cada categoria. No Painel, a barra fica
        vermelha quando o gasto passa do teto. Deixe vazio para não ter teto.
      </p>
      {erro && <p className="error" role="alert">{erro}</p>}

      {uso && uso.teto > 0 && (
        <div className="card">
          <Anel
            titulo={`Tetos usados em ${MESES_POR_EXTENSO[new Date().getMonth()]}`}
            fracao={uso.gasto / uso.teto}
            legenda={
              <>
                Gasto nas categorias com teto: <strong>{brlCentavos(uso.gasto)}</strong>
                <br />
                Soma dos tetos: <strong>{brlCentavos(uso.teto)}</strong>
              </>
            }
            alerta="Os gastos já passaram da soma dos tetos deste mês."
          />
        </div>
      )}

      <EstadoDaLista lista={categorias} falhou={erro !== null} oQue="as categorias" vazio="Nenhuma categoria de despesa ainda." />
      {categorias?.length === 0 && (
        <p className="muted">
          Crie as categorias no <Link href="/painel">Painel</Link>, no botão + (novo lançamento).
        </p>
      )}
      {categorias && categorias.length > 0 && (
        <div className="card">
          <h2>Teto mensal das despesas</h2>
          <ul className="tetos">
            {categorias.map((c) => (
              <LinhaTeto key={c.id} categoria={c} gastoNoMes={gastos ? gastoDe(c.nome) : null} onSalvar={salvarTeto} />
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
