"use client";

// Hook com o id do espaço do casal e do usuário logado (substitui o antigo useHousehold).

import { useEffect, useState } from "react";
import type { EspacoRepository } from "@/domain/repositorios";

export function useEspaco(repo: EspacoRepository) {
  const [espacoId, setEspacoId] = useState<string | null>(null);
  const [usuarioId, setUsuarioId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setUsuarioId(await repo.usuarioLogadoId());
      try {
        setEspacoId(await repo.meuEspacoId());
      } catch {
        setEspacoId(null);
      }
    })();
  }, [repo]);

  return { espacoId, usuarioId };
}
