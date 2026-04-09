import { NextResponse } from "next/server";
import { getExpiredAdminSessionCookieValue } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(getExpiredAdminSessionCookieValue());
  return response;
}
