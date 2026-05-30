import { type InputHTMLAttributes, type ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: ReactNode;
  error?: string;
  hint?: string;
}

export default function Input({ label, icon, error, hint, className = "", id, ...props }: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-text-primary">
          {label}
          {props.required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-muted">
            {icon}
          </div>
        )}
        <input
          id={inputId}
          className={`w-full bg-bg-input border text-text-primary placeholder-text-muted rounded-lg text-sm py-2.5 transition-colors duration-150 outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent disabled:opacity-70 disabled:cursor-not-allowed relative z-10 ${
            icon ? "pl-10 pr-3" : "px-3"
          } ${error ? "border-danger" : "border-border-input"} ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-danger font-medium">{error}</p>}
      {hint && !error && <p className="text-xs text-text-muted">{hint}</p>}
    </div>
  );
}
