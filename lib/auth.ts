import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";
import type { UserRole } from "@/lib/types";

export const ADMIN_SESSION_COOKIE = "admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12;

const USER_CREDENTIALS = [
  {
    username: env.ADMIN_USERNAME,
    password: env.ADMIN_PASSWORD,
    role: "admin" as UserRole
  },
  {
    username: env.MED_USERNAME,
    password: env.MED_PASSWORD,
    role: "med" as UserRole
  }
] as const;

function sign(value: string) {
  return createHmac("sha256", env.ADMIN_SESSION_SECRET).update(value).digest("hex");
}

function encodeSession(username: string, role: UserRole) {
  const payload = `${username}:${role}:${Math.floor(Date.now() / 1000)}`;
  const signature = sign(payload);
  return Buffer.from(`${payload}:${signature}`).toString("base64url");
}

function decodeSession(token: string) {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const [username, role, issuedAt, signature] = decoded.split(":");

    if (!username || !role || !issuedAt || !signature) {
      return null;
    }

    const payload = `${username}:${role}:${issuedAt}`;
    const expected = sign(payload);

    const receivedBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(receivedBuffer, expectedBuffer)
    ) {
      return null;
    }

    const issuedAtSeconds = Number(issuedAt);
    if (!Number.isFinite(issuedAtSeconds)) {
      return null;
    }

    const age = Math.floor(Date.now() / 1000) - issuedAtSeconds;
    if (age < 0 || age > SESSION_TTL_SECONDS) {
      return null;
    }

    if (role !== "admin" && role !== "med") {
      return null;
    }

    return { username, role: role as UserRole };
  } catch {
    return null;
  }
}

export function validateCredentials(username: string, password: string) {
  return USER_CREDENTIALS.find(
    (credential) => credential.username === username && credential.password === password
  ) ?? null;
}

export function createSessionToken(username: string, role: UserRole) {
  return encodeSession(username, role);
}

export async function getCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }

  return decodeSession(token);
}

export function isAuthenticatedRequest(request: NextRequest) {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }

  return decodeSession(token);
}

export function requireRoleApiAuth(request: NextRequest, role: UserRole) {
  const session = isAuthenticatedRequest(request);

  if (!session || session.role !== role) {
    throw new AppError("No autorizado para esta operación.", 401);
  }
}

export function getSessionCookieValue(username: string, role: UserRole) {
  return {
    name: ADMIN_SESSION_COOKIE,
    value: createSessionToken(username, role),
    httpOnly: true,
    sameSite: "lax" as const,
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS
  };
}

export function getExpiredAdminSessionCookieValue() {
  return {
    name: ADMIN_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: 0
  };
}
