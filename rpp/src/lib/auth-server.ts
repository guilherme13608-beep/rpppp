import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
} from "@/lib/session";

function isSecureRequest(request?: NextRequest): boolean {
  if (!request) return false;
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim() === "https";
  }
  return request.nextUrl.protocol === "https:";
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getAuthenticatedUser() {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  return user;
}

export async function setSessionCookie(
  response: NextResponse,
  payload: SessionPayload,
  request?: NextRequest
): Promise<void> {
  const token = await signSessionToken(payload);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(
  response: NextResponse,
  request?: NextRequest
): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: 0,
  });
}

/**
 * Valida se o usuário autenticado é dono da ficha OU possui role === "GM" (verificado no banco).
 */
export async function requireOwnedCharacter(characterId: string) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: "Não autenticado. Faça login para continuar." },
        { status: 401 }
      ),
      character: null,
      user: null,
      isGmOverride: false,
    };
  }

  const character = await prisma.character.findUnique({
    where: { id: characterId },
  });

  if (!character) {
    return {
      error: NextResponse.json(
        { error: "Personagem não encontrado." },
        { status: 404 }
      ),
      character: null,
      user,
      isGmOverride: false,
    };
  }

  const isOwner = character.userId === user.id;
  const isGm = user.role === "GM";

  if (!isOwner && !isGm) {
    return {
      error: NextResponse.json(
        { error: "Acesso negado a esta ficha de personagem." },
        { status: 403 }
      ),
      character: null,
      user,
      isGmOverride: false,
    };
  }

  return {
    error: null,
    character,
    user,
    isGmOverride: isGm && !isOwner,
  };
}

/**
 * Valida acesso exclusivo para contas com role === "GM" (verificado no banco).
 */
export async function requireGameMaster() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: "Não autenticado. Faça login para continuar." },
        { status: 401 }
      ),
      user: null,
    };
  }

  if (user.role !== "GM") {
    return {
      error: NextResponse.json(
        { error: "Acesso restrito ao Mestre de Jogo (GM)." },
        { status: 403 }
      ),
      user: null,
    };
  }

  return { error: null, user };
}
