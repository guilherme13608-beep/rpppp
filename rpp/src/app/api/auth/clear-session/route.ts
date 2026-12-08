import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth-server";

export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/login", request.url));
  clearSessionCookie(response, request);
  return response;
}
