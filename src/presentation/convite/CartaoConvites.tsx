"use client";

// Formulário de convite e lista de convites com "Copiar link" e "Cancelar".

import { useState } from "react";
import type { EntradaCriarConvite } from "@/application/criarConvite";
import type { Resultado } from "@/application/resultado";
import { type Convite, linkDoConvite, type StatusConvite } from "@/domain/espaco";

const STATUS: Record<StatusConvite, string> = { pending: "pendente", accepted: "aceito", revoked: "cancelado" };

type Props = {
  convites: Convite[];
  erro: string | null;
  onConvidar: (entrada: EntradaCriarConvite) => Promise<Resultado>;
  onRevogar: (conviteId: string) => void;
};

export function CartaoConvites({ convites, erro, onConvidar, onRevogar }: Props) {
  const [email, setEmail] = useState("");

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const r = await onConvidar({ email });
    if (r.ok) setEmail("");
  }

  return (
    <div className="card">
      <h2>Convidar pelo email</h2>
      <form className="row" onSubmit={enviar}>
        <label style={{ flex: 1 }}>
          Email do seu marido
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <button>Gerar convite</button>
      </form>
      {erro && <p className="error">{erro}</p>}
      <p className="muted" style={{ fontSize: ".85rem" }}>
        O app ainda não envia email. Copie o link gerado e mande por WhatsApp. Ele precisa criar a
        conta com este mesmo email.
      </p>

      <table>
        <tbody>
          {convites.map((c) => (
            <tr key={c.id}>
              <td>{c.email}</td>
              <td>
                <span className="badge">{STATUS[c.status] ?? c.status}</span>
              </td>
              <td className="num">
                {c.status === "pending" && (
                  <>
                    <button
                      className="ghost"
                      onClick={() => navigator.clipboard.writeText(linkDoConvite(location.origin, c.token))}
                    >
                      Copiar link
                    </button>{" "}
                    <button className="ghost" onClick={() => onRevogar(c.id)}>
                      Cancelar
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
