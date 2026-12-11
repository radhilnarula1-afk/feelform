# Typeform Research Notes

**Inspection Date:** 2026-12-12  
**Inspected Origins:** `https://www.typeform.com`, `https://tfsales.typeform.com` (publicly accessible without authentication)

---

## 1. Accessible vs. Login-Gated Areas

- **Publicly Accessible (Observed):**
  - Marketing & product pages (`https://www.typeform.com/`, `/forms`, `/templates`, `/templates/lead-generation`, `/templates/customer-feedback`).
  - Live public respondent form (`https://tfsales.typeform.com/to/PxcVKQGb`).
- **Login-Gated (Not Inspected):**
  - Creator workspace / dashboard (`https://admin.typeform.com/login`, `https://admin.typeform.com/signup`).
  - Form builder, question editor, drag-and-drop UI, and results/analytics dashboard.
  - Template previews on `/templates` were static images; "Use this template" redirects to signup.

---

## 2. Observed Visual & Interaction Patterns

### Respondent Experience (`tfsales.typeform.com/to/PxcVKQGb`)
- **Full-screen dark/focused canvas:** Dark plum-charcoal background (`#29222a`) with subtle ambient glow, high-contrast white question text, muted light-gray subtitles and placeholders.
- **One-question-at-a-time layout:**
  - Question counter badge (`1`) + required asterisk (`*`), question title, optional description.
  - Underline-only text inputs (`border-bottom`, bright white on focus, muted when unfocused) with `"Type your answer here..."` placeholder.
  - Multiple-choice items rendered as translucent pill/card buttons with `[A]`, `[B]` keycap badges; clicking an option auto-advances on single-select.
  - Solid `OK` primary button with dark text on light fill.
- **Progress indicator:** Thin full-width top bar (`role="progressbar"`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`) with `width 0.2s ease-in-out` transition.
- **Navigation controls:** Bottom-right `^` / `v` stepper buttons (disabled at boundaries) + inline validation error (`"Please fill this in"`).
- **Motion:** Vertical slide + fade transitions (`translateY(20px) -> 0` on enter, `0 -> translateY(-20px)` on exit, ~`400ms ease-in-out`).

### Marketing / Brand Aesthetic (`www.typeform.com`)
- Clean editorial hierarchy mixing serif display headings with geometric sans-serif UI text.
- Alternating light (`#ffffff` / `#f7f7f6`) and deep ink (`#191919` / `#29222a`) surfaces, subtle `1px` borders, medium rounded corners, and hover border-radius morphing on buttons.

---

## 3. Originality & Adaptation Notes

- All components, CSS tokens, and copy in **Feelform** are written from scratch.
- Proprietary Typeform fonts (`Tobias`, `TWK Lausanne`) and brand assets are **not** used; Feelform uses open Google Fonts (`Inter` and `Instrument Serif` / `Plus Jakarta Sans`) and `lucide-react` icons.
- Creator dashboard, 3-pane builder, and results analytics are designed originally to satisfy the project requirements with the same clean, conversational product feel.
