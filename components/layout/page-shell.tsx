import { cn } from "@/lib/utils";

type PageShellProps = {
  children: React.ReactNode;
  className?: string;
};

export function PageShell({ children, className }: PageShellProps) {
  return (
    <main className={cn("mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-8 md:px-8", className)}>
      {children}
    </main>
  );
}
