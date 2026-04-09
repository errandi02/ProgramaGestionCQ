import { NextRequest, NextResponse } from "next/server";
import { requireRoleApiAuth } from "@/lib/auth";
import { getDateFromSearchParams } from "@/lib/date";
import { AppError, getErrorMessage } from "@/lib/errors";
import { getDashboardSummary } from "@/lib/dashboard-service";

export async function GET(request: NextRequest) {
  try {
    requireRoleApiAuth(request, "admin");
    const date = getDateFromSearchParams(request.nextUrl.searchParams.get("date") ?? undefined);
    const summary = await getDashboardSummary(date);
    return NextResponse.json(summary);
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }

    return NextResponse.json(
      { error: getErrorMessage(error, "No se pudo cargar el dashboard.") },
      { status: 500 }
    );
  }
}
