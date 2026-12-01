import type { ComponentType, CSSProperties } from "react";

type MihwarGlassIconProps = {
  icon: ComponentType<{ size?: number | string; strokeWidth?: number; "aria-hidden"?: boolean }>;
  size?: number;
  tone?: "teal" | "blue" | "green" | "gold";
  className?: string;
};

export function MihwarGlassIcon({
  icon: Icon,
  size = 38,
  tone = "teal",
  className = "",
}: MihwarGlassIconProps) {
  const palette: Record<NonNullable<MihwarGlassIconProps["tone"]>, CSSProperties> = {
    teal: { "--mihwar-icon-accent": "#12B6B8", "--mihwar-icon-accent-soft": "#16445A" } as CSSProperties,
    blue: { "--mihwar-icon-accent": "#16445A", "--mihwar-icon-accent-soft": "#071B2D" } as CSSProperties,
    green: { "--mihwar-icon-accent": "#547A65", "--mihwar-icon-accent-soft": "#071B2D" } as CSSProperties,
    gold: { "--mihwar-icon-accent": "#C5A56A", "--mihwar-icon-accent-soft": "#16445A" } as CSSProperties,
  };

  return (
    <span className={`mihwar-glass-icon mihwar-glass-icon-${tone} ${className}`} style={palette[tone]} aria-hidden="true">
      <span className="mihwar-glass-icon-shine" />
      <span className="mihwar-glass-icon-depth" />
      <Icon size={size} strokeWidth={1.7} aria-hidden={true} />
    </span>
  );
}
