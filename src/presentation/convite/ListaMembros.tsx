"use client";

import type { Membro } from "@/domain/espaco";

export function ListaMembros({ membros }: { membros: Membro[] }) {
  return (
    <div className="card">
      <h2>Quem está no espaço</h2>
      <table>
        <tbody>
          {membros.map((m) => (
            <tr key={m.usuarioId}>
              <td>{m.nomeExibido ?? "Sem nome"}</td>
              <td className="num">
                <span className="badge">{m.papel === "owner" ? "dona(o)" : "membro"}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
