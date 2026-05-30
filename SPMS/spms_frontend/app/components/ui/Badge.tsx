import { type ReactNode } from "react";

type BadgeVariant = "success" | "warning" | "danger" | "info" | "neutral" | "accent";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  dot?: boolean;
  className?: string;
}

const styles: Record<BadgeVariant, string> = {
  success: "bg-success-light text-success",
  warning: "bg-warning-light text-warning",
  danger: "bg-danger-light text-danger",
  info: "bg-info-light text-info",
  neutral: "bg-bg-tertiary text-text-secondary",
  accent: "bg-accent-light text-accent",
};

export default function Badge({ variant = "neutral", children, dot, className = "" }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[variant]} ${className}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${variant === "success" ? "bg-success" : variant === "warning" ? "bg-warning" : variant === "danger" ? "bg-danger" : variant === "info" ? "bg-info" : variant === "accent" ? "bg-accent" : "bg-text-muted"}`} />}
      {children}
    </span>
  );
}
