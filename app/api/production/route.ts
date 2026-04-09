import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { requireRoleApiAuth } from "@/lib/auth";
import { AppError, getErrorMessage } from "@/lib/errors";
import { saveProduction } from "@/lib/production-service";

export async function POST(request: NextRequest) {
  try {
    requireRoleApiAuth(request, "admin");
    const payload = await request.json();
    const result = await saveProduction(payload);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Revisa los datos de producción enviados.", details: error.flatten() },
        { status: 400 }
      );
    }

    if (error instanceof AppError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }

    return NextResponse.json(
      { error: getErrorMessage(error, "No se pudo guardar la producción.") },
      { status: 500 }
    );
  }
}
