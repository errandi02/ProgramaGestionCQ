import { EmployeeProductionPage } from "@/components/production-plan/employee-production-page";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { requireAuthenticatedUser } from "@/lib/auth-guards";
import { getDashboardSummary } from "@/lib/dashboard-service";
import { getDateFromSearchParams } from "@/lib/date";
import { getProductionPlanForDate } from "@/lib/production-plan-service";

type HomeProps = {
  searchParams?: Promise<{ date?: string | string[] }>;
};

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: HomeProps) {
  const session = await requireAuthenticatedUser();

  if (session.role === "med") {
    const plan = await getProductionPlanForDate(new Date());
    return <EmployeeProductionPage data={plan} />;
  }

  const params = (await searchParams) ?? {};
  const selectedDate = getDateFromSearchParams(params.date);
  const data = await getDashboardSummary(selectedDate);

  return <DashboardPage initialData={data} />;
}
