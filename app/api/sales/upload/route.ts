import { NextRequest, NextResponse } from "next/server";
import { requireRoleApiAuth } from "@/lib/auth";
import { AppError, getErrorMessage } from "@/lib/errors";
import { importSalesReport } from "@/lib/sales-service";

export async function POST(request: NextRequest) {
  try {
    requireRoleApiAuth(request, "admin");
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Debes adjuntar un archivo Excel válido." },
        { status: 400 }
      );
    }

    const result = await importSalesReport(file);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }

    return NextResponse.json(
      { error: getErrorMessage(error, "No se pudo importar el Excel.") },
      { status: 500 }
    );
  }
}
