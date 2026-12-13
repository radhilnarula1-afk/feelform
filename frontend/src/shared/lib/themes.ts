import type { CSSProperties } from "react";
import type { FormTheme } from "@/shared/types/api";

export interface ThemePreset {
  id: string;
  name: string;
  theme: Required<FormTheme>;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "nocturne-plum",
    name: "Nocturne Plum",
    theme: {
      presetId: "nocturne-plum",
      backgroundColor: "#26212c",
      textColor: "#ffffff",
      mutedColor: "#b8b0c4",
      buttonColor: "#ffffff",
      buttonTextColor: "#1e1b24",
      fontFamily: "sans",
      cornerRadius: "rounded",
    },
  },
  {
    id: "pearl-white",
    name: "Pearl White",
    theme: {
      presetId: "pearl-white",
      backgroundColor: "#faf9f7",
      textColor: "#191919",
      mutedColor: "#6b6862",
      buttonColor: "#191919",
      buttonTextColor: "#ffffff",
      fontFamily: "sans",
      cornerRadius: "rounded",
    },
  },
  {
    id: "classic-blue",
    name: "Classic Blue",
    theme: {
      presetId: "classic-blue",
      backgroundColor: "#f0f5ff",
      textColor: "#0f294a",
      mutedColor: "#4a6484",
      buttonColor: "#0445af",
      buttonTextColor: "#ffffff",
      fontFamily: "sans",
      cornerRadius: "rounded",
    },
  },
  {
    id: "inky-black",
    name: "Inky Black",
    theme: {
      presetId: "inky-black",
      backgroundColor: "#111113",
      textColor: "#fafafa",
      mutedColor: "#9ca3af",
      buttonColor: "#f59e0b",
      buttonTextColor: "#111113",
      fontFamily: "mono",
      cornerRadius: "sharp",
    },
  },
  {
    id: "forest-sage",
    name: "Forest Sage",
    theme: {
      presetId: "forest-sage",
      backgroundColor: "#142923",
      textColor: "#f3f7f4",
      mutedColor: "#9ec2b5",
      buttonColor: "#5eead4",
      buttonTextColor: "#0f241e",
      fontFamily: "serif",
      cornerRadius: "rounded",
    },
  },
  {
    id: "warm-terracotta",
    name: "Warm Terracotta",
    theme: {
      presetId: "warm-terracotta",
      backgroundColor: "#fdf4ef",
      textColor: "#331c14",
      mutedColor: "#7c5b4f",
      buttonColor: "#c2410c",
      buttonTextColor: "#ffffff",
      fontFamily: "serif",
      cornerRadius: "pill",
    },
  },
];

export function resolveTheme(theme?: FormTheme): Required<FormTheme> {
  const base =
    THEME_PRESETS.find((p) => p.id === "pearl-white")?.theme ??
    THEME_PRESETS[0].theme;
  return {
    presetId: theme?.presetId || base.presetId,
    backgroundColor: theme?.backgroundColor || base.backgroundColor,
    textColor: theme?.textColor || base.textColor,
    mutedColor: theme?.mutedColor || base.mutedColor,
    buttonColor: theme?.buttonColor || base.buttonColor,
    buttonTextColor: theme?.buttonTextColor || base.buttonTextColor,
    fontFamily: theme?.fontFamily || base.fontFamily,
    cornerRadius: theme?.cornerRadius || base.cornerRadius,
  };
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6;
}

export function getThemeCssVars(theme?: FormTheme): CSSProperties {
  const t = resolveTheme(theme);
  const light = isLightHex(t.backgroundColor);
  const fontStack =
    t.fontFamily === "serif"
      ? "Georgia, Cambria, 'Times New Roman', serif"
      : t.fontFamily === "mono"
        ? "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace"
        : "var(--font-inter), system-ui, -apple-system, sans-serif";

  return {
    "--resp-bg": t.backgroundColor,
    "--resp-ink": t.textColor,
    "--resp-muted": t.mutedColor,
    "--resp-btn-bg": t.buttonColor,
    "--resp-btn-ink": t.buttonTextColor,
    "--resp-surface": light ? "rgba(0,0,0,0.04)" : "rgba(255,255,255,0.07)",
    "--resp-surface-hover": light ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.13)",
    "--resp-surface-selected": light ? "rgba(0,0,0,0.11)" : "rgba(255,255,255,0.18)",
    "--resp-border": light ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.22)",
    "--resp-radius":
      t.cornerRadius === "pill" ? "9999px" : t.cornerRadius === "sharp" ? "4px" : "10px",
    fontFamily: fontStack,
  } as CSSProperties;
}
