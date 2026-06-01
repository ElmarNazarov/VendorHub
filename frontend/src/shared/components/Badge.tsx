import { cn } from "../utils/cn";

export interface BadgeProps {
  children: React.ReactNode;
  colorClass?: string;
  className?: string;
}

export function Badge({ children, colorClass = "bg-slate-100 text-slate-700", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        colorClass,
        className,
      )}
    >
      {children}
    </span>
  );
}
