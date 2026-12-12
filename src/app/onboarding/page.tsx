"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { createClient } from "@/infrastructure/supabase/client";

function Onboarding() {
  const params = useSearchParams();
  const router = useRouter();
  const [token, setToken] = useState(params.get("token") ?? "");
  const [nome, setNome] = useState("");
  const [espaco, setEspaco] = useState("Nossa casa");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Quem já pertence a um espaço vai direto para o painel.
  useEffect(() => {
    createClient()
      .from("household_members")
      .select("household_id")
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) router.replace("/painel");
      });
  }, [router]);

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await createClient().rpc("create_household", {
      p_name: espaco,
      p_display_name: nome || null,
    });
    if (error) setError(error.message);
    else router.replace("/painel");
    setLoading(false);
  }

  async function aceitar(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await createClient().rpc("accept_invite", {
      p_token: token.trim(),
      p_display_name: nome || null,
    });
    if (error) setError("Convite inválido. Confira se você entrou com o mesmo email do convite.");
    else router.replace("/painel");
    setLoading(false);
  }

  const temConvite = token.length > 0;

  return (
    <div className="center">
      <h1>Bem-vinda(o)!</h1>
      <p className="muted">
        {temConvite
          ? "Você recebeu um convite para um espaço compartilhado."
          : "Crie o espaço do casal. Depois você convida o seu marido pelo email dele."}
      </p>

      <form onSubmit={temConvite ? aceitar : criar}>
        <label>
          Seu nome
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Como aparece no app" />
        </label>

        {temConvite ? (
          <label>
            Código do convite
            <input value={token} onChange={(e) => setToken(e.target.value)} />
          </label>
        ) : (
          <label>
            Nome do espaço
            <input required value={espaco} onChange={(e) => setEspaco(e.target.value)} />
          </label>
        )}

        <button disabled={loading}>{temConvite ? "Entrar no espaço" : "Criar espaço"}</button>
        {error && <p className="error">{error}</p>}
      </form>

      {!temConvite && (
        <p className="muted" style={{ fontSize: ".85rem" }}>
          Recebeu um código de convite? Cole-o no link <code>/onboarding?token=...</code> que foi enviado.
        </p>
      )}
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense>
      <Onboarding />
    </Suspense>
  );
}
