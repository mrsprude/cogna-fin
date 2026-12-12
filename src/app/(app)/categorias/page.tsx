"use client";

// Rota /categorias: teto mensal de cada categoria de despesa.

import Link from "next/link";
import { useMemo } from "react";
import { SupabaseCategoriaRepository } from "@/infrastructure/repositorios/categoriaRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { LinhaTeto } from "@/presentation/categorias/LinhaTeto";
import { useCategorias } from "@/presentation/categorias/useCategorias";

export default function CategoriasPage() {
  const repo = useMemo(() => new SupabaseCategoriaRepository(createClient()), []);
  const { categorias, erro, salvarTeto } = useCategorias(repo);

  return (
    <>
      <h1>Categorias</h1>
      <p className="muted">
        Defina quanto vocês querem gastar no máximo por mês em cada categoria. No Painel, a barra fica
        vermelha quando o gasto passa do teto. Deixe vazio para não ter teto.
      </p>
      {erro && <p className="error">{erro}</p>}

      <div className="card">
        <h2>Teto mensal das despesas</h2>
        {categorias.length === 0 ? (
          <p className="muted">
            Nenhuma categoria de despesa ainda. Crie as categorias no <Link href="/painel">Painel</Link>.
          </p>
        ) : (
          <table>
            <tbody>
              {categorias.map((c) => (
                <LinhaTeto key={c.id} categoria={c} onSalvar={salvarTeto} />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
