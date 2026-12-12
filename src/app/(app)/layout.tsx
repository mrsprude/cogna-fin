import { redirect } from "next/navigation";
import { SupabaseEspacoRepository } from "@/infrastructure/repositorios/espacoRepository";
import { createClient } from "@/infrastructure/supabase/server";
import { MenuLateral } from "@/presentation/MenuLateral";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  // Erro na consulta não é o mesmo que "ainda não tem espaço": mostra o erro
  // em vez de mandar para o onboarding (isso causava um loop sem explicação).
  let espacoId: string | null = null;
  let erro: string | null = null;
  try {
    espacoId = await new SupabaseEspacoRepository(supabase).meuEspacoId();
  } catch (e) {
    erro = e instanceof Error ? e.message : "Erro desconhecido.";
  }
  if (erro) {
    return (
      <div className="center">
        <h1>Não foi possível carregar o seu espaço</h1>
        <p className="error">{erro}</p>
        <p className="muted">Tente de novo em instantes. Se o erro continuar, envie esta mensagem para quem cuida do app.</p>
      </div>
    );
  }
  if (!espacoId) redirect("/onboarding");

  return (
    <div className="app">
      <MenuLateral />
      <main className="conteudo">{children}</main>
    </div>
  );
}
