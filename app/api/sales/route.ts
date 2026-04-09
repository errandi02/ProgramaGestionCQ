import { NextRequest, NextResponse } from "next/server";
import { requireRoleApiAuth } from "@/lib/auth";
import { getDateFromSearchParams } from "@/lib/date";
import { AppError, getErrorMessage } from "@/lib/errors";
import { prisma } from "@/app/prisma/client";

export async function GET(request: NextRequest) {
  try {
    requireRoleApiAuth(request, "admin");
    const date = getDateFromSearchParams(request.nextUrl.searchParams.get("date") ?? undefined);
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const sales = await prisma.dailySales.findMany({
      where: {
        date: {
          gte: date,
          lt: nextDate
        }
      },
      include: {
        flavor: true,
        sourceReport: true
      },
      orderBy: {
        flavor: {
          name: "asc"
        }
      }
    });

    return NextResponse.json(
      sales.map((item) => ({
        id: item.id,
        flavor: item.flavor.name,
        soldUnits: item.soldUnits,
        portionsSold: item.portionsSold,
        wholeCakesSold: item.wholeCakesSold,
        unitPrice: Number(item.unitPrice),
        totalRevenue: Number(item.totalRevenue),
        sourceReport: item.sourceReport?.originalName ?? null
      }))
    );
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }

    return NextResponse.json(
      { error: getErrorMessage(error, "No se pudieron cargar las ventas.") },
      { status: 500 }
    );
  }
}
