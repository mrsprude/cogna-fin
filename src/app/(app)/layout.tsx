import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  const { data: membro } = await supabase
    .from("household_members")
    .select("household_id")
    .limit(1)
    .maybeSingle();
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
