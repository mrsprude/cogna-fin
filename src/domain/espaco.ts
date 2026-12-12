// Espaço do casal (household), membros e convites.

export type Papel = "owner" | "member";
export type StatusConvite = "pending" | "accepted" | "revoked";

export type Membro = {
  usuarioId: string;
  nomeExibido: string | null;
  papel: Papel;
};

export type Convite = {
  id: string;
  email: string;
  token: string;
  status: StatusConvite;
};

/** Link que a pessoa convidada abre (enviado por WhatsApp por enquanto). */
export function linkDoConvite(origem: string, token: string): string {
  return `${origem}/onboarding?token=${token}`;
}

/** Emails são comparados sem espaços e em minúsculas (igual ao accept_invite no banco). */
export function normalizarEmail(email: string): string {
  return email.trim().toLowerCase();
}
