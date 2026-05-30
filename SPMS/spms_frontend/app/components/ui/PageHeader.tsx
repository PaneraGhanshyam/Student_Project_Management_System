import { type ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export default function PageHeader({ title, subtitle, icon, action, className = "" }: PageHeaderProps) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 ${className}`}>
      <div className="flex items-center gap-4">
        {icon && (
          <div className="p-3 rounded-2xl shadow-lg shadow-indigo-500/20 animate-float" style={{ background: "var(--accent-gradient)" }}>
            <div className="text-white">{icon}</div>
          </div>
        )}
        <div>
          <h1 className="text-2xl font-black text-text-primary tracking-tight">{title}</h1>
          {subtitle && <p className="text-sm text-text-muted mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}
