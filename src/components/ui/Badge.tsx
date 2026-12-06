import type { ReactNode } from "react";

type BadgeTone = "botanical" | "rose" | "pea" | "beige" | "danger" | "neutral";

const toneStyles: Record<BadgeTone, string> = {
  botanical: "bg-[#E8F0E6] text-[#2D5A27] border-[#2D5A27]/15",
  rose: "bg-[#FCE7F0] text-[#7C3454] border-[#7C3454]/15",
  pea: "bg-[#E0E7FF] text-[#2B3B78] border-[#2B3B78]/15",
  beige: "bg-[#EFEAE1] text-[#4A4338] border-[#D6CCC0]",
  danger: "bg-red-50 text-red-800 border-red-200",
  neutral: "bg-[#FDFBF7] text-[#5A625A] border-[#E2DACD]",
};

export function Badge({
  children,
  tone = "botanical",
  className = "",
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium tracking-wide ${toneStyles[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
