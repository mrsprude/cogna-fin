import type { NextRequest } from "next/server";
import { updateSession } from "@/infrastructure/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // /api (função Python) valida o próprio token, então fica fora do middleware.
  matcher: [
    // manifest.webmanifest e sw.js precisam abrir sem login, senão o navegador não instala o app.
    "/((?!api|_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
