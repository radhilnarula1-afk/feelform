# Feelform Design System

An original, cohesive design token system inspired by conversational form interfaces.

---

## 1. Typography

- **UI & Body Font (`--font-sans`):** `Inter` (weights 400, 500, 600, 700), fallback `system-ui, sans-serif`.
- **Editorial / Display Accent (`--font-serif`):** `Newsreader` or `Instrument Serif` (optional for welcome/thank-you headlines).
- **Scale:**
  - Respondent Question Title: `1.75rem` – `2.25rem` (`28px`–`36px`), weight `500`, line-height `1.25`, tracking `-0.02em`.
  - Respondent Description: `1.0625rem` (`17px`), weight `400`, line-height `1.5`, muted color.
  - Respondent Input: `1.375rem` – `1.5rem` (`22px`–`24px`), underline-style or clean card input.
  - Builder / Dashboard Headings: `1.25rem`–`1.5rem` (`20px`–`24px`), weight `600`.
  - UI Labels & Controls: `0.875rem` (`14px`), weight `500`.
  - Helper / Microcopy: `0.75rem` (`12px`), weight `500`.

---

## 2. Color Palette

### Creator Workspace (Dashboard, Builder, Results) — Crisp Light Theme
- `--bg-canvas`: `#F7F7F5` (warm off-white workspace background)
- `--bg-surface`: `#FFFFFF` (cards, panels, modals)
- `--bg-subtle`: `#F0EFEA` (hover states, secondary pills)
- `--ink-primary`: `#191919` (primary text, primary dark CTA)
- `--ink-secondary`: `#5C5C58` (descriptions, secondary labels)
- `--ink-muted`: `#8C8C86` (placeholders, disabled text)
- `--border-subtle`: `#E5E4DF` (1px structural dividers)
- `--border-focus`: `#191919`
- `--accent-primary`: `#0445AF` (focus rings, active selection, primary action accent)
- `--accent-soft`: `#EBF1FC` (selected question highlight, active badge)
- `--status-published-bg`: `#E6F4EA`, `--status-published-ink`: `#137333`
- `--status-draft-bg`: `#F1F3F4`, `--status-draft-ink`: `#5F6368`
- `--danger`: `#D93025`, `--danger-soft`: `#FCE8E6`

### Respondent Experience — Conversational Focused Canvas
- Default dark-plum conversational theme (inspired by observed live Typeform feel) with high contrast:
  - `--resp-bg`: `#1E1B24` (deep plum-charcoal canvas)
  - `--resp-ink`: `#FFFFFF`
  - `--resp-muted`: `#B5B0BE`
  - `--resp-surface`: `rgba(255, 255, 255, 0.08)` (option cards)
  - `--resp-surface-hover`: `rgba(255, 255, 255, 0.14)`
  - `--resp-surface-selected`: `rgba(255, 255, 255, 0.22)`
  - `--resp-border`: `rgba(255, 255, 255, 0.28)`
  - `--resp-cta-bg`: `#FFFFFF`, `--resp-cta-ink`: `#191919`
  - `--resp-error`: `#FF7B72`

---

## 3. Spacing, Radii, Shadows & Motion

- **Spacing:** 4px base scale (`4, 8, 12, 16, 20, 24, 32, 48, 64`).
- **Radii:**
  - Small controls / buttons / keycaps: `6px` (`--radius-sm`)
  - Inputs / option cards / list items: `8px` (`--radius-md`)
  - Modals / summary cards: `12px` (`--radius-lg`)
- **Shadows:**
  - Subtle elevation for dropdowns/modals: `0 8px 24px rgba(0, 0, 0, 0.08)`
  - Focus ring: `0 0 0 2px #FFFFFF, 0 0 0 4px #0445AF`
- **Motion:**
  - Fast UI feedback: `150ms cubic-bezier(0.22, 1, 0.36, 1)`
  - Respondent question slide/fade (`AnimatePresence mode="wait"`): `320ms cubic-bezier(0.22, 1, 0.36, 1)`, `y: ±24px` (disabled when `prefers-reduced-motion` is enabled).
  - Progress bar: `width 250ms ease-out`.
