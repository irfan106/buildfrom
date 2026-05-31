# BuildFrom — Design System

> Sage green + warm gold. Editorial. Earthy. Calm.

Source of truth for tokens lives in [`apps/frontend/src/styles/design-tokens.css`](apps/frontend/src/styles/design-tokens.css). This doc is the human-readable companion. If a value here disagrees with `design-tokens.css`, the CSS wins — update this doc.

The aesthetic is two-zone: **dark zones** (navbar, hero bands, footer, CTA cards, login/contact brand panels) and **light zones** (content surfaces, cards, forms). Pages mix the two.

---

## Color Palette

### Dark zone
| Token | Value | Usage |
|---|---|---|
| `--dark-bg` | `#2c3a2c` | Hero bands, footer, dark CTA cards |
| `--dark-surface` | `#3d5a40` | Raised dark surface |
| `--dark-elevated` | `#4a6d4d` | Further-raised dark element |
| `--dark-text` | `#fefae0` | Text on dark zones (cream) |
| `--dark-text-muted` | `rgba(254,250,224,0.58)` | Secondary text on dark |
| `--dark-border` | `rgba(255,255,255,0.10)` | Divider on dark |
| `--dark-glass` | `rgba(44,58,44,0.85)` | Smoked dark glass |

### Light zone
| Token | Value | Usage |
|---|---|---|
| `--light-bg` | `#fffef6` | Outer page background (cream-white) |
| `--light-surface` | `#ffffff` | Cards, panels |
| `--light-elevated` | `#f0f2e4` | Subtle raised tint |
| `--light-border` | `#ccd5ae` | Borders |
| `--light-border-soft` | `#dde4c0` | Softer borders |
| `--light-text` | `#2c3a2c` | Primary text |
| `--light-text-sec` | `#3d5a40` | Secondary text |
| `--light-text-muted` | `#5e6e58` | Muted text |
| `--light-text-faint` | `#8a9784` | Meta, timestamps |

### Brand accents
| Token | Value | Usage |
|---|---|---|
| `--emerald` | `#6b8f71` | Primary CTA, links, active states |
| `--emerald-hover` | `#3d5a40` | Button hover, deep accent |
| `--emerald-light` | `#8aab8e` | Hover tint, soft accent |
| `--emerald-lighter` | `#ccd5ae` | Card borders, hairlines |
| `--emerald-tint` | `#e9edc9` | Selected bg, ghost button bg |
| `--emerald-glow` | `rgba(107,143,113,0.18)` | Focus rings, soft glow |
| `--coral` | `#d4a373` | Warm gold accent (secondary) |
| `--coral-light` | `#e0bb95` | Soft warm tint |
| `--coral-tint` | `#fdf5ec` | Pale warm bg |

### Semantic
| Token | Value | Usage |
|---|---|---|
| `--success` / `--success-tint` | `#10B981` / `#ECFDF5` | Confirmations |
| `--warning` / `--warning-tint` | `#F59E0B` / `#FFFBEB` | Caution |
| `--danger` / `--danger-tint` | `#EF4444` / `#FEF2F2` | Errors, destructive |

### Category accents
`--cat-saas`, `--cat-validation`, `--cat-community`, `--cat-productivity`, `--cat-other` — each with a `-bg` tint companion. Used on problem tag pills.

### Glass surfaces
| Token | Value |
|---|---|
| `--glass-dark` | `rgba(255,255,255,0.07)` |
| `--glass-dark-border` | `rgba(255,255,255,0.13)` |
| `--glass-light` | `rgba(254,250,224,0.80)` |
| `--glass-light-border` | `rgba(255,255,255,0.90)` |

`backdrop-filter: blur(...)` is **permitted** on these surfaces (it's part of the look). Do not extend to other elements.

---

## Typography

Two-font system. Display serif for editorial headings, sans for body / UI.

- `--font-display`: `"Lora", Georgia, serif` (weights 400/500/600/700, plus italics)
- `--font-body`: `"Inter", system-ui, -apple-system, sans-serif` (weights 400/500/600/700/800)

Use **display** for: h1, h2, h3 in editorial/marketing pages (Landing, About, Contact, Login brand panel), hero headlines, page section titles. Use **body** for everything else.

### Size scale
| Token | Value |
|---|---|
| `--fs-xs` | `0.75rem` |
| `--fs-sm` | `0.8125rem` |
| `--fs-base` | `0.9rem` |
| `--fs-md` | `0.95rem` |
| `--fs-lg` | `1.125rem` |
| `--fs-xl` | `1.35rem` |
| `--fs-2xl` | `1.75rem` |
| `--fs-3xl` | `2.5rem` |
| `--fs-hero` | `clamp(3rem, 5.5vw, 4.8rem)` |

### Weight scale
`--fw-normal` 400 · `--fw-medium` 500 · `--fw-semibold` 600 · `--fw-bold` 700 · `--fw-extrabold` 800 · `--fw-black` 900.

### Line height
`--lh-tight` 1.08 · `--lh-snug` 1.28 · `--lh-normal` 1.55 · `--lh-relaxed` 1.72.

### Letter spacing
`--ls-tight` -0.045em (display headlines) · `--ls-snug` -0.025em (h2/h3) · `--ls-normal` -0.01em.

---

## Spacing

`--sp-1` 0.25rem · `--sp-2` 0.5rem · `--sp-3` 0.75rem · `--sp-4` 1rem · `--sp-5` 1.25rem · `--sp-6` 1.5rem · `--sp-8` 2rem · `--sp-10` 2.5rem · `--sp-12` 3rem · `--sp-16` 4rem · `--sp-20` 5rem · `--sp-24` 6rem.

---

## Border Radius

| Token | Value | Usage |
|---|---|---|
| `--radius-sm` | `6px` | Small chips, hairline corners |
| `--radius-md` | `10px` | Buttons (legacy), tag pills |
| `--radius-lg` | `14px` | Inputs, smaller cards |
| `--radius-xl` | `18px` | Cards, panels |
| `--radius-2xl` | `22px` | Large cards, leaderboard items, hero cards |
| `--radius-full` | `9999px` | Pills, **buttons**, navbar shell, dividers |

**Buttons are pill-shaped** (`--radius-full`). All three sizes (sm/md/lg). Arrow circles inside buttons stay `border-radius: 50%`.

---

## Shadows

| Token | Value |
|---|---|
| `--light-shadow-sm` | `0 1px 3px rgba(44,58,44,0.07), 0 1px 2px rgba(44,58,44,0.05)` |
| `--light-shadow-md` | `0 4px 16px rgba(44,58,44,0.09), 0 2px 6px rgba(44,58,44,0.05)` |
| `--light-shadow-lg` | `0 12px 40px rgba(44,58,44,0.10), 0 4px 12px rgba(44,58,44,0.05)` |

Shadows are sage-tinted (RGB matches `--dark-bg`), not pure black. Keep opacity under `0.12`.

---

## Layout

| Token | Value | Notes |
|---|---|---|
| `--max-w` | `1120px` | Page content width |
| `--max-w-sm` | `640px` | Narrow column (legal pages) |
| `--max-w-auth` | `420px` | Auth form column |
| `--nav-h` | `92px` | Navbar height + breathing room |
| Breakpoint | `920px` | Tablet → mobile |
| Breakpoint | `640px` | Phone |

Page shell: `width: min(var(--max-w), calc(100% - 2rem))`, `margin: 0 auto`.

Navbar is `position: fixed`, sits floating with `top: 1.6rem`. Page content needs `padding-top: var(--nav-h)` or sections use `scroll-margin-top: calc(var(--nav-h) + 1.5rem)`. Login + Contact pages use a split layout where the panels apply `padding-top: calc(var(--nav-h) + ...)` directly so the panels go edge-to-edge with no body bg showing.

---

## Components

### Navbar (`mast`)
- Cream pill `#fefae0`, `border-radius: 999px`, floats at `top: 1.6rem`
- Brand badge: dark square `#1e2b1e` with cream stem SVG inside
- Wordmark: "Build**From**" — "Build" dark, "From" emerald
- Dividers: 1px vertical lines `rgba(30,43,30,0.14)` separating brand / nav rail / actions
- Nav links: dot marker + label, active = dark pill bg `#1e2b1e` + cream text
- Actions: user button (avatar + name + chevron) or "Sign in" link, then "Post a problem" dark CTA

### Footer
- Cream zone with brand column (logo badge + wordmark + tagline + CTAs) + 3-column links grid (Product / Company / Account) + Legal & Policies row + bottom copyright
- Account column is **auth-aware**: signed in shows profile/projects/waitlists/builder/sign-out, signed out shows sign-in/get-started
- Brand badge: cream `#fefae0` rounded square with sage + tan blobs inside

### Buttons (`<Button />`)
Polymorphic component. Variants:
- `contained` (default) — emerald solid bg, cream text. On dark zones: cream bg, dark text.
- `outlined` — transparent bg, sage border. On dark: cream border + text.
- `text` — bare link-style.
- `ghost` — emerald tint bg, no border.

Modifiers: `size` (`sm` / `md` / `lg`), `onDark`, `trailingArrow` (renders a circle with arrow on hover), `fullWidth`, `loading`, polymorphic `as` / `to` for Link integration.

Shape: pill (`border-radius: 999px`) at every size. Arrow circle inside is `50%`.

### Hero (editorial, two-tone split — landing page)
- Dark column on the left (`--dark-bg`): h1 in display serif, cream copy, CTA row, stats row, animated entrance
- Light column on the right: live feed / illustrative content card
- Optional scroll-driven `lp-hero-recede` animation on the inner block (be careful — known footgun: !important transform applied at scrollY=0 distorts the hero at page load)

### Hero (centered band — About, Contact)
- Solid `--dark-bg` band, optional radial green glow behind text
- Section pill ("About", "Contact") + display-serif h1 + muted cream paragraph

### Cards
- Light surface `#ffffff`, border `var(--light-border-soft)`, `border-radius: var(--radius-xl)`, `var(--light-shadow-sm)` (hover → `-md`)
- Top accent variants: `border-top: 3px solid var(--emerald)` for stat cards, `border-left: 4px solid var(--emerald)` for quote/leaderboard

### Section Pill
- Small uppercase label above section headings
- Light: `background: var(--emerald-tint)`, `color: var(--emerald-hover)`, `border-radius: 999px`, `font-size: var(--fs-xs)`, `letter-spacing: 0.08em`
- Dark variant: `section-pill section-pill--dark` — translucent cream on dark zones

### Form fields
- Label: `var(--fs-sm)`, semibold, `var(--light-text-sec)`
- Input: white bg, `border: 1px solid var(--light-border)`, `border-radius: var(--radius-lg)`
- Focus: `border-color: var(--emerald)` + emerald glow ring
- Dark zone variant: rgba-white fill, cream text, emerald focus

### Tabs (login + contact)
- Container: `background: var(--light-surface)`, 1px soft border, `border-radius: var(--radius-xl)`, `padding: 3px`
- Tab: transparent → active = white bg + small shadow + dark text. Each tab `border-radius: calc(var(--radius-xl) - 2px)`.

### Toast
- Bottom-center stack via `ToastContext`
- Variants: success (emerald), error (danger), info

### Skeleton / Spinner
- Shimmer: `linear-gradient(90deg, var(--light-elevated) 25%, var(--light-surface) 50%, var(--light-elevated) 75%)`, `animation: shimmer 1.5s infinite`
- Spinner: 36px circle, 3px sage border, top emerald, `animation: spin 0.7s linear infinite`

---

## Animation

- `--ease-out` — content entrances
- `--ease-bump` — emphasis (CTA pulse, badge ping)
- `--dur-fast` 120ms — micro interactions (hover, focus)
- `--dur-base` 200ms — most transitions
- `--dur-slow` 350ms — layout shifts
- `--dur-enter` 600ms — page / section entrances

Respect `prefers-reduced-motion`.

---

## What to NEVER do

- No emoji icons inside primary UI chrome (navbar, buttons, headings). Use SVG. Emoji is OK in body copy, footer signal blocks, footer link icons sparingly.
- No pure black (`#000`). Use `--light-text` (`#2c3a2c`).
- No glassmorphism outside the four `--glass-*` tokens. No `backdrop-filter` on cards or modals.
- No heavy shadows (opacity > `0.12`).
- No hardcoded hex values in component CSS — use tokens. (Exception: SVG fills inside JSX components for the logo badge.)
- No gradient backgrounds on regular cards — only the dark-zone brand panels and the LP hero use gradients.
- No `text-transform: uppercase` on body or h1/h2. Allowed on small labels (section pills, channel labels, masthead "BUILDFROM" mark).
- No fonts beyond Lora + Inter.
- No new top-level CSS files. Edit `design-tokens.css` / `base.css` / `components.css` / `page-primitives.css`, or scope to a `PageName.css` next to the page.
- No inline `style={{ ... }}` — always a CSS class.

---

## File layout

```
apps/frontend/src/styles/
  design-tokens.css   — :root variables (source of truth)
  base.css            — resets, body, scrollbar, focus ring
  components.css      — Navbar, Footer, Buttons, cards, forms, badges, etc.
  page-primitives.css — page-shell, section-header, section-pill, content-wrap, cta-section
  detail-page.css     — shared layout for problem / project detail pages
  pages.css           — page-specific styles for older pages (mostly LandingPage)
apps/frontend/src/pages/<PageName>.css — per-page styles
```
