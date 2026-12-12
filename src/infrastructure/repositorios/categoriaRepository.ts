// CategoriaRepository com Supabase.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Categoria, NovaCategoria } from "@/domain/categoria";
import { type Centavos, centavosParaReais } from "@/domain/dinheiro";
import type { CategoriaRepository } from "@/domain/repositorios";
import { categoriaDoBanco, type LinhaCategoria } from "@/infrastructure/supabase/mapeamento";

export class SupabaseCategoriaRepository implements CategoriaRepository {
  constructor(private readonly db: SupabaseClient) {}

  async listar(): Promise<Categoria[]> {
    const { data, error } = await this.db
      .from("categories")
      .select("id, name, kind, monthly_budget")
      .order("name");
    if (error) throw new Error(error.message);
    return ((data ?? []) as LinhaCategoria[]).map(categoriaDoBanco);
  }

  async criar(espacoId: string, c: NovaCategoria): Promise<void> {
    const { error } = await this.db.from("categories").insert({ household_id: espacoId, name: c.nome, kind: c.tipo });
    if (error) throw new Error(error.message);
  }

  async definirTeto(categoriaId: string, teto: Centavos | null): Promise<void> {
    const { error } = await this.db
      .from("categories")
      .update({ monthly_budget: teto === null ? null : centavosParaReais(teto) })
      .eq("id", categoriaId);
    if (error) throw new Error(error.message);
  }
}
