"use client";

// Rota /onboarding: só monta as peças (src/presentation/onboarding).

import { Suspense, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { aceitarConvite } from "@/application/aceitarConvite";
import { criarEspaco } from "@/application/criarEspaco";
import { SupabaseEspacoRepository } from "@/infrastructure/repositorios/espacoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { FormOnboarding } from "@/presentation/onboarding/FormOnboarding";

function Onboarding() {
  const params = useSearchParams();
  const router = useRouter();
  const repo = useMemo(() => new SupabaseEspacoRepository(createClient()), []);

  // Quem já pertence a um espaço vai direto para o painel.
  useEffect(() => {
    repo
      .meuEspacoId()
      .then((id) => {
        if (id) router.replace("/painel");
      })
      .catch(() => {});
  }, [repo, router]);

  return (
    <FormOnboarding
      tokenInicial={params.get("token") ?? ""}
      onCriar={(entrada) => criarEspaco(repo, entrada)}
      onAceitar={(entrada) => aceitarConvite(repo, entrada)}
      onConcluido={() => router.replace("/painel")}
    />
  );
}

export default function OnboardingPage() {
  return (
    <Suspense>
      <Onboarding />
    </Suspense>
  );
}
