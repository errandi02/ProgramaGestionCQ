import { cn } from "@/lib/utils";

type SectionCardProps = {
  children: React.ReactNode;
  className?: string;
};

export function SectionCard({ children, className }: SectionCardProps) {
  return (
    <section
      className={cn(
        "rounded-[28px] border border-brand-100/80 bg-white/90 p-6 shadow-card backdrop-blur",
        className
      )}
    >
      {children}
    </section>
  );
}
