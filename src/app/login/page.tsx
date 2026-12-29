"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/infrastructure/supabase/client";
import { Marca } from "@/presentation/Marca";

function LoginForm() {
  const params = useSearchParams();
  const rawNext = params.get("next") ?? "/painel";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/painel";

  const [mode, setMode] = useState<"entrar" | "criar">("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    params.get("erro") ? "Link inválido ou expirado. Tente entrar novamente." : null
  );
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMsg(null);
    const supabase = createClient();

    if (mode === "entrar") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError("Email ou senha incorretos.");
      else window.location.href = next;
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
      if (error) setError(error.message);
      else if (data.session) window.location.href = next;
      else setMsg("Enviamos um link de confirmação para o seu email. Abra-o para continuar.");
    }
    setLoading(false);
  }

  return (
    <div className="center">
      <div className="marca-app"><Marca /></div>
      <div className="card">
      <h1>{mode === "entrar" ? "Entrar" : "Criar conta"}</h1>
      <p className="muted">
        {mode === "entrar" ? "Entre com o seu email." : "Crie a sua conta com email e senha."}
      </p>
      <form onSubmit={submit}>
        <label>
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Senha
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button disabled={loading}>{mode === "entrar" ? "Entrar" : "Criar conta"}</button>
        {error && <p className="error" role="alert">{error}</p>}
        {msg && <p className="pos">{msg}</p>}
      </form>
      <p className="muted">
        {mode === "entrar" ? "Ainda não tem conta? " : "Já tem conta? "}
        <button type="button" className="link" onClick={() => setMode(mode === "entrar" ? "criar" : "entrar")}>
          {mode === "entrar" ? "Criar conta" : "Entrar"}
        </button>
      </p>
      <p className="muted" style={{ fontSize: ".85rem" }}>
        Seu marido deve criar a conta com o mesmo email que você convidar.
      </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
