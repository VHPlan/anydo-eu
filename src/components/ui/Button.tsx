import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const baseClasses =
  "inline-flex items-center justify-center gap-2.5 rounded-[2px] font-medium tracking-[-0.01em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BEFF46] disabled:pointer-events-none disabled:opacity-50 cursor-pointer whitespace-nowrap";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#BEFF46] text-[#08090A] hover:bg-[#D0FF78] active:scale-[0.985] font-semibold shadow-[0_8px_28px_rgba(190,255,70,0.16)] hover:shadow-[0_10px_34px_rgba(190,255,70,0.26)]",
  secondary:
    "border border-[#2A2D33] bg-[#0E1013] text-[#F5F5F5] hover:border-[#BEFF46]/70 hover:bg-[#15181C]",
  ghost: "text-[#A1A1AA] hover:text-[#F5F5F5]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs tracking-[0.02em]",
  md: "h-11 px-6 text-sm",
  lg: "h-13 px-7 text-[15px]",
};

export function buttonStyles(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string
) {
  return cn(baseClasses, variantClasses[variant], sizeClasses[size], className);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button className={buttonStyles(variant, size, className)} {...props}>
      {children}
    </button>
  );
}

interface AnchorButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function AnchorButton({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: AnchorButtonProps) {
  return (
    <a className={buttonStyles(variant, size, className)} {...props}>
      {children}
    </a>
  );
}
