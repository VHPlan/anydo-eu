import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  label: string;
  title: string;
  description?: string;
  className?: string;
  align?: "left" | "center";
}

export function SectionHeading({
  label,
  title,
  description,
  className,
  align = "left",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "space-y-3.5",
        align === "center" && "mx-auto max-w-3xl text-center",
        align === "left" && "max-w-3xl",
        className
      )}
    >
      <div className={cn("flex items-center gap-3", align === "center" && "justify-center")}>
        <span className="h-px w-6 bg-[#BEFF46]" aria-hidden="true" />
        <p className="font-mono text-xs font-medium tracking-[0.18em] text-[#BEFF46] uppercase">
          {label}
        </p>
      </div>
      <h2 className="font-display text-3xl leading-[1.06] font-semibold tracking-[-0.035em] text-[#F5F5F5] sm:text-4xl lg:text-[3.1rem] text-balance">
        {title}
      </h2>
      {description ? (
        <p className="max-w-2xl text-[15px] leading-relaxed text-[#A1A1AA] sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}
