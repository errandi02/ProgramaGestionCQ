import { NextRequest, NextResponse } from "next/server";
import {
  getSessionCookieValue,
  validateCredentials
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  const payload = await request.json().catch(() => null);
  const username = String(payload?.username ?? "").trim();
  const password = String(payload?.password ?? "");

  if (!username || !password) {
    return NextResponse.json(
      { error: "Debes introducir usuario y contraseña." },
      { status: 400 }
    );
  }

  const user = validateCredentials(username, password);

  if (!user) {
    return NextResponse.json(
      { error: "Credenciales no válidas." },
      { status: 401 }
    );
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(getSessionCookieValue(user.username, user.role));
  return response;
}
