---
name: "QRoom — Privacy-First Campus Design System"
description: "Trustworthy academic and public-health minimalism for QRoom, a privacy-first university classroom seat-logging and COVID-19 contact tracing PWA."
---

## Overview

QRoom embodies **trustworthy academic and public-health minimalism**, drawing inspiration from Material You, Linear, and Apple Health. Designed for university students and campus health coordinators, the interface prioritizes immediate clarity, high contrast, generous breathing room, and zero visual clutter. Every surface reinforces local-first privacy: seat logs never leave the student's device unless explicitly exported for anonymized contact tracing.

## Colors

The palette pairs **Deep Academic Blue** (`#2563EB`) for primary actions and institutional trust with **Emerald Green** (`#10B981`) for verified on-device privacy badges and check-ins, and **Warm Amber** (`#F59E0B`) for COVID-19 case reporting. Light mode uses a crisp off-white canvas (`#F8FAFC`) with pure white (`#FFFFFF`) elevated cards; Dark mode shifts to deep slate (`#0F172A`) with elevated `#1E293B` card surfaces.

- **academic-blue (`#2563EB`):** Primary brand action color for check-in CTAs, active navigation states, and focus rings.
- **privacy-emerald (`#10B981`):** Reserved strictly for verified check-in confirmations and "100% On-Device • Private" trust indicators.
- **alert-amber (`#F59E0B`):** Reserved for COVID-19 positive-case reporting prompts and high-visibility export actions.

```yaml
colors:
  academic-blue: "#2563EB"
  privacy-emerald: "#10B981"
  on-privacy-emerald: "#002113"
  alert-amber: "#F59E0B"
  on-alert-amber: "#2A1700"
  light:
    primary: "#2563EB"
    on-primary: "#FFFFFF"
    primary-container: "#EEF0FF"
    on-primary-container: "#002A78"
    secondary: "#006C49"
    on-secondary: "#FFFFFF"
    secondary-container: "#BEFFDB"
    on-secondary-container: "#003824"
    warning-container: "#FFEEDE"
    on-warning-container: "#472A00"
    surface: "#F8FAFC"
    surface-container-low: "#F1F5F9"
    surface-container: "#FFFFFF"
    surface-container-high: "#E2E8F0"
    on-surface: "#0F172A"
    on-surface-variant: "#475569"
    outline: "#94A3B8"
    outline-variant: "#E2E8F0"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#410002"
  dark:
    primary: "#2563EB"
    on-primary: "#FFFFFF"
    primary-container: "#1E3A8A"
    on-primary-container: "#DBE1FF"
    secondary: "#10B981"
    on-secondary: "#002113"
    secondary-container: "#003824"
    on-secondary-container: "#BEFFDB"
    warning-container: "#472A00"
    on-warning-container: "#FFEEDE"
    surface: "#0F172A"
    surface-container-low: "#0B1120"
    surface-container: "#1E293B"
    surface-container-high: "#334155"
    on-surface: "#F8FAFC"
    on-surface-variant: "#94A3B8"
    outline: "#64748B"
    outline-variant: "#334155"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
```

## Typography

QRoom pairs **Plus Jakarta Sans** for crisp geometric headings with **Inter** for high-legibility UI body text and **JetBrains Mono** for seat codes (e.g., `Room B4 • Row 03 • Seat 12`), timestamps, and anonymized JSON log previews. All timestamps and seat numbers use `tabular-nums` for vertical scanability.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.3px
  headline-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.2px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile student screens target a `390px` viewport with a **Fluid Grid**, `16px` horizontal page padding, and a fixed `68px` bottom navigation bar (with safe-area bottom padding). The desktop staff QR Sticker Generator targets a `1440px` viewport with a **Fixed Split-Screen Grid** (`380px` left control sidebar + fluid right A4 print preview canvas). All spacing adheres strictly to a `4px` / `8px` grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

QRoom uses **subtle ambient shadows** (`0 1px 3px rgba(15, 23, 42, 0.05), 0 4px 12px rgba(15, 23, 42, 0.03)`) paired with crisp `1px` `outline-variant` borders on pure white `#FFFFFF` cards in light mode, and `#1E293B` cards in dark mode. No heavy drop shadows or glassmorphic blurs are used on content cards; modal sheets use a clean `rgba(15, 23, 42, 0.55)` scrim.

## Shapes

Cards and modal sheets use `16px` (`rounded-lg`) corners; buttons, form inputs, and seat-picker pills use `12px` (`rounded-md`) corners; status pills, privacy shields, and badges use full pill radii (`rounded-full`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp, clinical, and immediate. State changes complete in `120ms`, bottom-sheet modals enter in `240ms` with a decelerating curve, and the QR viewfinder laser line sweeps smoothly without distracting bounce.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy is **calm, transparent, and action-oriented**. It avoids alarming medical jargon or marketing buzzwords. Privacy assurances are stated plainly ("100% On-Device • Private", "No name, email, or student ID is attached"). Buttons use clear verb phrases ("Save Seat to Device", "Send to COVID Coordinator", "Print A4 Labels"). Seat codes always follow the monospace format `Room B4 • Row 03 • Seat 12`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
