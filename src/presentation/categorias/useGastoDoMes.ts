"use client";

// Gastos do mês atual por categoria (vêm da função Python), para a tela
// Categorias mostrar quanto de cada teto já foi usado.

import { useEffect, useState } from "react";
import type { ResumoRepository } from "@/domain/repositorios";
import type { ResumoCategoria } from "@/domain/resumo";

export function useGastoDoMes(repo: ResumoRepository) {
  const [porCategoria, setPorCategoria] = useState<ResumoCategoria[] | null>(null);
  useEffect(() => {
    const hoje = new Date();
    const mes = hoje.getMonth() + 1;
    repo
      .buscar({ tipo: "month", ano: hoje.getFullYear(), mes, semestre: mes <= 6 ? 1 : 2 })
      .then((r) => setPorCategoria(r ? r.porCategoria : []))
      .catch(() => setPorCategoria([]));
  }, [repo]);
  return porCategoria;
}
