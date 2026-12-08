import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

const AUTH_PAGES = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  // Proteção das APIs exclusivas do Mestre (GM)
  if (pathname.startsWith("/api/gm")) {
    if (!session) {
      return NextResponse.json(
        { error: "Não autenticado. Faça login para continuar." },
        { status: 401 }
      );
    }
    if (session.role !== "GM") {
      return NextResponse.json(
        { error: "Acesso restrito ao Mestre de Jogo (GM)." },
        { status: 403 }
      );
    }
    return NextResponse.next();
  }

  // Proteção das páginas da Tela do Mestre (/gm)
  if (pathname.startsWith("/gm")) {
    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== "GM") {
      return NextResponse.redirect(new URL("/characters", request.url));
    }
    return NextResponse.next();
  }

  // Proteção das rotas de API de personagens
  if (pathname.startsWith("/api/characters")) {
    if (!session) {
      return NextResponse.json(
        { error: "Não autenticado. Faça login para acessar suas fichas." },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  // Proteção das páginas de personagens e fichas
  if (pathname.startsWith("/characters")) {
    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Redirecionar usuários já autenticados ao acessar /login ou /register
  if (AUTH_PAGES.includes(pathname) && session) {
    const dest = session.role === "GM" ? "/gm" : "/characters";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/characters/:path*",
    "/api/characters/:path*",
    "/gm/:path*",
    "/gm",
    "/api/gm/:path*",
    "/login",
    "/register",
  ],
};
