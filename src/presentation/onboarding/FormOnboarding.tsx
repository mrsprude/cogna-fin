"use client";

// Formulário do onboarding: cria o espaço do casal ou entra por convite (token no link).

import { useState } from "react";
import type { EntradaAceitarConvite } from "@/application/aceitarConvite";
import type { EntradaCriarEspaco } from "@/application/criarEspaco";
import type { Resultado } from "@/application/resultado";
import { Marca } from "@/presentation/Marca";

type Props = {
  tokenInicial: string;
  onCriar: (entrada: EntradaCriarEspaco) => Promise<Resultado<string>>;
  onAceitar: (entrada: EntradaAceitarConvite) => Promise<Resultado<string>>;
  onConcluido: () => void;
};

export function FormOnboarding({ tokenInicial, onCriar, onAceitar, onConcluido }: Props) {
  const [token, setToken] = useState(tokenInicial);
  const [nome, setNome] = useState("");
  const [espaco, setEspaco] = useState("Nossa casa");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  const temConvite = token.length > 0;

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
    setErro(null);
    const r = temConvite
      ? await onAceitar({ token, nomeExibido: nome })
      : await onCriar({ nome: espaco, nomeExibido: nome });
    if (r.ok) onConcluido();
    else setErro(r.erro);
    setCarregando(false);
  }

  return (
    <div className="center">
      <div className="marca-app"><Marca /></div>
      <div className="card">
      <h1>Bem-vinda(o)!</h1>
      <p className="muted">
        {temConvite
          ? "Você recebeu um convite para um espaço compartilhado."
          : "Crie o espaço do casal. Depois você convida o seu marido pelo email dele."}
      </p>

      <form onSubmit={enviar}>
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

        <button disabled={carregando}>{temConvite ? "Entrar no espaço" : "Criar espaço"}</button>
        {erro && <p className="error" role="alert">{erro}</p>}
      </form>

      {!temConvite && (
        <p className="muted" style={{ fontSize: ".85rem" }}>
          Recebeu um código de convite? Cole-o no link <code>/onboarding?token=...</code> que foi enviado.
        </p>
      )}
      </div>
    </div>
  );
}
