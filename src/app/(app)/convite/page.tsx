"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/infrastructure/supabase/client";
import { useHousehold } from "@/lib/useHousehold";

type Membro = { user_id: string; display_name: string | null; role: string };
type Convite = { id: string; email: string; token: string; status: string };

export default function ConvitePage() {
  const { householdId } = useHousehold();
  const [membros, setMembros] = useState<Membro[]>([]);
  const [convites, setConvites] = useState<Convite[]>([]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    const supabase = createClient();
    const [m, c] = await Promise.all([
      supabase.from("household_members").select("user_id, display_name, role"),
      supabase
        .from("household_invites")
        .select("id, email, token, status")
        .order("created_at", { ascending: false }),
    ]);
    setMembros((m.data as Membro[]) ?? []);
    setConvites((c.data as Convite[]) ?? []);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function convidar(e: React.FormEvent) {
    e.preventDefault();
    if (!householdId) return;
    setError(null);
    const { error } = await createClient()
      .from("household_invites")
      .insert({ household_id: householdId, email: email.trim().toLowerCase() });
    if (error) setError(error.message);
    else {
      setEmail("");
      carregar();
    }
  }

  async function revogar(id: string) {
    await createClient().from("household_invites").update({ status: "revoked" }).eq("id", id);
    carregar();
  }

  const link = (token: string) => `${location.origin}/onboarding?token=${token}`;

  return (
    <>
      <h1>Convidar</h1>

      <div className="card">
        <h2>Quem está no espaço</h2>
        <table>
          <tbody>
            {membros.map((m) => (
              <tr key={m.user_id}>
                <td>{m.display_name ?? "Sem nome"}</td>
                <td className="num">
                  <span className="badge">{m.role === "owner" ? "dona(o)" : "membro"}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>Convidar pelo email</h2>
        <form className="row" onSubmit={convidar}>
          <label style={{ flex: 1 }}>
            Email do seu marido
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <button>Gerar convite</button>
        </form>
        {error && <p className="error">{error}</p>}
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
                  <span className="badge">
                    {{ pending: "pendente", accepted: "aceito", revoked: "cancelado" }[c.status] ?? c.status}
                  </span>
                </td>
                <td className="num">
                  {c.status === "pending" && (
                    <>
                      <button
                        className="ghost"
                        onClick={() => navigator.clipboard.writeText(link(c.token))}
                      >
                        Copiar link
                      </button>{" "}
                      <button className="ghost" onClick={() => revogar(c.id)}>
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
    </>
  );
}
