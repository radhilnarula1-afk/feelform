import { cn } from "@/shared/lib/utils";

interface FyLogoProps {
  size?: number;
  variant?: "dark" | "light";
  className?: string;
}

export function FyLogo({
  size = 34,
  variant = "dark",
  className,
}: FyLogoProps) {
  return (
    <div
      style={{ width: size, height: size }}
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-[10px] border transition-transform duration-200",
        variant === "dark"
          ? "border-white/25 bg-gradient-to-b from-[#2C2C2E] to-[#161618] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_12px_rgba(0,0,0,0.35)]"
          : "border-[#191919]/15 bg-gradient-to-b from-[#27272A] to-[#111113] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_10px_rgba(0,0,0,0.18)]",
        className
      )}
    >
      <span className="select-none text-[15px] font-bold lowercase leading-none tracking-[-0.05em]">
        fy
      </span>
    </div>
  );
}
