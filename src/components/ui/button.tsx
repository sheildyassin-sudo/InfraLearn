import { cn } from "@/lib/utils/cn";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type ButtonSize = "sm" | "md" | "lg" | "icon";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  loading,
  icon,
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-foreground/20 disabled:pointer-events-none disabled:opacity-50",
        {
          "bg-foreground text-background hover:bg-foreground/90 shadow-sm":
            variant === "primary",
          "bg-surface text-foreground hover:bg-surface-hover border border-border shadow-sm":
            variant === "secondary",
          "text-muted hover:bg-surface-hover hover:text-foreground":
            variant === "ghost",
          "text-error hover:bg-error/10":
            variant === "danger",
          "border border-border bg-transparent text-foreground hover:bg-surface-hover shadow-sm":
            variant === "outline",
        },
        {
          "h-7 px-2.5 text-xs": size === "sm",
          "h-9 px-3.5 text-sm": size === "md",
          "h-11 px-5 text-sm": size === "lg",
          "h-9 w-9 p-0": size === "icon",
        },
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : icon ? (
        <span className="shrink-0">{icon}</span>
      ) : null}
      {children}
    </button>
  );
}
