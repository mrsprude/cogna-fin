"use client";

// Rota /convite: só monta as peças (src/presentation/convite).

import { useMemo } from "react";
import { SupabaseEspacoRepository } from "@/infrastructure/repositorios/espacoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { CartaoConvites } from "@/presentation/convite/CartaoConvites";
import { ListaMembros } from "@/presentation/convite/ListaMembros";
import { useConvites } from "@/presentation/convite/useConvites";
import { useEspaco } from "@/presentation/useEspaco";

export default function ConvitePage() {
  const repo = useMemo(() => new SupabaseEspacoRepository(createClient()), []);
  const { espacoId } = useEspaco(repo);
  const { membros, convites, erro, convidar, revogar } = useConvites(repo, espacoId);

  return (
    <>
      <h1>Convidar</h1>
      <ListaMembros membros={membros} />
      <CartaoConvites convites={convites} erro={erro} onConvidar={convidar} onRevogar={revogar} />
    </>
  );
}
