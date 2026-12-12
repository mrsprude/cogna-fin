import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/infrastructure/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  const { data: membro, error } = await supabase
    .from("household_members")
    .select("household_id")
    .limit(1)
    .maybeSingle();

  // Erro na consulta não é o mesmo que "ainda não tem espaço": mostra o erro
  // em vez de mandar para o onboarding (isso causava um loop sem explicação).
  if (error) {
    return (
      <div className="center">
        <h1>Não foi possível carregar o seu espaço</h1>
        <p className="error">{error.message}</p>
        <p className="muted">Tente de novo em instantes. Se o erro continuar, envie esta mensagem para quem cuida do app.</p>
      </div>
    );
  }
  if (!membro) redirect("/onboarding");

  return (
    <div className="shell">
      <nav className="nav">
        <span className="brand">cogna-fin</span>
        <Link href="/painel">Painel</Link>
        <Link href="/dividas">Dívidas</Link>
        <Link href="/convite">Convidar</Link>
        <form action="/auth/signout" method="post" style={{ display: "inline" }}>
          <button className="ghost" type="submit">Sair</button>
        </form>
      </nav>
      {children}
    </div>
  );
}
