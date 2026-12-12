import { NextResponse } from "next/server";
import { createClient } from "@/infrastructure/supabase/server";

// Destino do link de confirmação de email do Supabase.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/painel";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const safe = next.startsWith("/") && !next.startsWith("//") ? next : "/painel";
      return NextResponse.redirect(`${origin}${safe}`);
    }
  }
  return NextResponse.redirect(`${origin}/login?erro=link`);
}
