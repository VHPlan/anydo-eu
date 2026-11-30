import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses: Record<NonNullable<LogoProps["size"]>, string> = {
  sm: "text-xl tracking-[-0.045em]",
  md: "text-2xl tracking-[-0.05em]",
  lg: "text-3xl tracking-[-0.055em]",
};

export function Logo({ className, size = "md" }: LogoProps) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline font-display font-bold leading-none select-none",
        sizeClasses[size],
        className
      )}
      aria-label="ANYDO"
    >
      <span className="text-[#F5F5F5]">any</span>
      <span className="text-[#BEFF46]">do.</span>
    </span>
  );
}
