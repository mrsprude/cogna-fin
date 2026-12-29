"use client";

// Rota /convite: só monta as peças (src/presentation/convite).

import { useMemo } from "react";
import { SupabaseEspacoRepository } from "@/infrastructure/repositorios/espacoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { Cabecalho } from "@/presentation/Cabecalho";
import { CartaoConvites } from "@/presentation/convite/CartaoConvites";
import { ListaMembros } from "@/presentation/convite/ListaMembros";
import { useConvites } from "@/presentation/convite/useConvites";
import { EstadoDaLista } from "@/presentation/EstadoDaLista";
import { useEspaco } from "@/presentation/useEspaco";

export default function ConvitePage() {
  const repo = useMemo(() => new SupabaseEspacoRepository(createClient()), []);
  const { espacoId } = useEspaco(repo);
  const { membros, convites, erro, convidar, revogar } = useConvites(repo, espacoId);

  return (
    <>
      <Cabecalho titulo="Convidar" />
      <EstadoDaLista lista={membros} falhou={erro !== null} oQue="quem está no espaço" vazio="Ninguém no espaço ainda." />
      {membros && membros.length > 0 && <ListaMembros membros={membros} />}
      <CartaoConvites convites={convites ?? []} erro={erro} onConvidar={convidar} onRevogar={revogar} />
    </>
  );
}
