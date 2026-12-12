// EspacoRepository com Supabase (espaço do casal, membros e convites).

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Convite, Membro } from "@/domain/espaco";
import type { EspacoRepository } from "@/domain/repositorios";
import {
  conviteDoBanco,
  type LinhaConvite,
  type LinhaMembro,
  membroDoBanco,
} from "@/infrastructure/supabase/mapeamento";

export class SupabaseEspacoRepository implements EspacoRepository {
  constructor(private readonly db: SupabaseClient) {}

  async usuarioLogadoId(): Promise<string | null> {
    const { data } = await this.db.auth.getUser();
    return data.user?.id ?? null;
  }

  async meuEspacoId(): Promise<string | null> {
    const { data, error } = await this.db.from("household_members").select("household_id").limit(1).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as { household_id: string } | null)?.household_id ?? null;
  }

  async criar(nome: string, nomeExibido: string | null): Promise<string> {
    const { data, error } = await this.db.rpc("create_household", { p_name: nome, p_display_name: nomeExibido });
    if (error) throw new Error(error.message);
    return data as string;
  }

  async aceitarConvite(token: string, nomeExibido: string | null): Promise<string> {
    const { data, error } = await this.db.rpc("accept_invite", { p_token: token, p_display_name: nomeExibido });
    if (error) throw new Error(error.message);
    return data as string;
  }

  async listarMembros(): Promise<Membro[]> {
    const { data, error } = await this.db.from("household_members").select("user_id, display_name, role");
    if (error) throw new Error(error.message);
    return ((data ?? []) as LinhaMembro[]).map(membroDoBanco);
  }

  async listarConvites(): Promise<Convite[]> {
    const { data, error } = await this.db
      .from("household_invites")
      .select("id, email, token, status")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return ((data ?? []) as LinhaConvite[]).map(conviteDoBanco);
  }

  async criarConvite(espacoId: string, email: string): Promise<void> {
    const { error } = await this.db.from("household_invites").insert({ household_id: espacoId, email });
    if (error) throw new Error(error.message);
  }

  async revogarConvite(conviteId: string): Promise<void> {
    const { error } = await this.db.from("household_invites").update({ status: "revoked" }).eq("id", conviteId);
    if (error) throw new Error(error.message);
  }
}
