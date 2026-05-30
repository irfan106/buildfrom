# BuildFrom — Design System

Reference: ChronoTask (https://dribbble.com/shots/25000009-ChronoTask-Landing-Page)

Every component, page, and UI element in this project must follow this spec exactly.
No dark themes. No glassmorphism. No orange. No custom one-off styles.

---

## Color Palette

| Token | Value | Usage |
|---|---|---|
| `--blue` | `#2b7fff` | Primary buttons, links, active states, focus rings |
| `--blue-hover` | `#1a6fef` | Primary button hover |
| `--blue-tint` | `#eff5ff` | Button ghost bg, validation btn bg, selected bg |
| `--blue-tint-hover` | `#daeaff` | Ghost button hover |
| `--text-primary` | `#111111` | Headings, body text |
| `--text-secondary` | `#555555` | Nav links, labels |
| `--text-muted` | `#777777` | Descriptions, subtitles |
| `--text-faint` | `#aaaaaa` | Meta info, timestamps, char counters |
| `--text-placeholder` | `#999999` | Input placeholders, comment counts |
| `--bg-page` | `#efefef` | Outer page background |
| `--bg-card` | `#ffffff` | All cards, navbar, panels |
| `--bg-input` | `#ffffff` | Form inputs |
| `--bg-subtle` | `#f9f9f9` | Comment bubbles, secondary panels |
| `--bg-tag` | `#f3f3f3` | Tag pills background |
| `--bg-tab` | `#f0f0f0` | Tab bar background |
| `--border` | `#ebebeb` | Card borders, dividers |
| `--border-input` | `#dcdcdc` | Input borders |
| `--border-pill` | `#cccccc` | Section pill label borders |
| `--hero-dot` | `#d0d0d0` | Dot grid dots in hero background |
| `--hero-bg` | `#f8f8f8` | Hero section background |
| `--accent-card-bg` | `#2b7fff` | Blue accent info card |

---

## Typography

- **Font family**: `"Manrope", system-ui, sans-serif`
- **Import**: Google Fonts Manrope (weights 400, 500, 600, 700, 800)
- **Color scheme**: `light` — never dark

| Role | Size | Weight | Color |
|---|---|---|---|
| Hero H1 | `clamp(2.6rem, 5vw, 4.6rem)` | 800 | `#111111` |
| Hero H1 muted span | same | 800 | `#b0b0b0` |
| Section H2 | `clamp(1.8rem, 3vw, 2.6rem)` | 700 | `#111111` |
| Card H2 | `1.4rem` | 700 | `#111111` |
| Card H3 | `1rem` | 600 | `#111111` |
| Body / descriptions | `0.92rem–1rem` | 400 | `#777777` |
| Nav links | `0.92rem` | 500 | `#555555` |
| Section pill | `0.78rem` | 400 | `#777777` |
| Tag pill | `0.75rem` | 500 | `#555555` |
| Meta / timestamps | `0.8rem–0.82rem` | 500 | `#999999–#aaaaaa` |
| Form label | `0.875rem` | 600 | `#333333` |
| Form input | `0.92rem` | 400 | `#111111` |

Letter spacing:
- Hero H1: `-0.035em`
- Section H2: `-0.025em`
- Card H2: `-0.02em`

---

## Border Radius

| Element | Radius |
|---|---|
| Navbar, hero section | `16–24px` |
| Cards (problem, info, feature) | `20px` |
| Buttons (primary, secondary) | `10px` |
| Tag pills, section pills | `999px` (full round) |
| Form inputs / textareas | `10px` |
| Comment bubbles | `12px` |
| Tab bar container | `10px` |
| Tab bar active item | `7px` |
| Validation buttons | `8px` |
| Ghost "I face this too" button | `8px` |

---

## Shadows

| Element | Shadow |
|---|---|
| Navbar | `0 1px 6px rgba(0,0,0,0.06)` |
| Cards (default) | `0 2px 12px rgba(0,0,0,0.05)` |
| Cards (hover) | `0 10px 28px rgba(0,0,0,0.09)` |
| Tab bar active | `0 1px 4px rgba(0,0,0,0.1)` |
| Focus ring | `0 0 0 3px rgba(43,127,255,0.12)` |

No heavy shadows. No colored shadows. No `backdrop-filter`.

---

## Components

### Navbar
- White card (`#ffffff`), `border-radius: 16px`, subtle shadow
- Left: logo (blue dot + brand name, bold)
- Center: nav links (gray, hover → dark)
- Right: "Sign in" text button + "Post a problem" primary button
- On mobile (`< 920px`): hide center nav links

### Section Pill Label
- Small rounded badge above every section heading
- `border: 1px solid #cccccc`, `background: #ffffff`, `color: #777777`
- `border-radius: 999px`, `padding: 0.28rem 1rem`, `font-size: 0.78rem`
- On blue accent cards: `background: rgba(255,255,255,0.15)`, `border-color: rgba(255,255,255,0.3)`, `color: #ffffff`

### Hero Section
- `background-color: #f8f8f8` with CSS dot grid: `radial-gradient(circle, #d0d0d0 1px, transparent 1px)` at `22px 22px`
- `border-radius: 24px`, centered text, `padding: 5.5rem 2rem 4.5rem`
- H1: bold dark + muted gray span for second line (like "all in one place")
- Subtitle: gray, max 42ch wide
- Two CTA buttons centered below

### Primary Button
- `background: #2b7fff`, `color: #ffffff`, `border-radius: 10px`
- `padding: 0.7rem 1.5rem`, `font-weight: 600`, `font-size: 0.92rem`
- Hover: `#1a6fef` + `translateY(-1px)`

### Secondary / Outline Button
- `background: #ffffff`, `border: 1px solid #cccccc`, `color: #111111`, `border-radius: 10px`
- Hover: `border-color: #888888` + `translateY(-1px)`

### Problem Card
- White, `border: 1px solid #ebebeb`, `border-radius: 20px`, soft shadow
- Top row: tag pill (category) + validation count
- H3 title: 600 weight, dark
- Excerpt: gray, small
- Footer (border-top `#f0f0f0`): "👍 I face this too" ghost-blue button + comment count

### Tag Pill
- `background: #f3f3f3`, `color: #555555`, `border-radius: 999px`
- `padding: 0.22rem 0.65rem`, `font-size: 0.75rem`, `font-weight: 500`

### Info Card (white)
- Same card style as problem card
- Section pill label on top, then H2, then body text

### Info Card (accent — blue)
- `background: #2b7fff`, `border-color: #2b7fff`
- H2: white; body/list: `rgba(255,255,255,0.85)`
- Section pill adapted (white-tinted)

### Tab Bar
- Container: `background: #f0f0f0`, `border-radius: 10px`, `padding: 0.25rem`
- Buttons: transparent, `color: #777777`, `border-radius: 7px`
- Active: white bg, dark text, subtle shadow

### Form Fields
- Label: `0.875rem`, 600 weight, `#333333`
- Input/textarea: white bg, `border: 1px solid #dcdcdc`, `border-radius: 10px`
- Focus: `border-color: #2b7fff` + blue focus ring
- Char counter: `0.76rem`, `#aaaaaa`, right-aligned

### Auth Tabs
- `border-bottom: 1px solid #ebebeb` on container
- Each tab: transparent bg, `border-bottom: 2px solid transparent`
- Active: `color: #2b7fff`, `border-bottom-color: #2b7fff`

### Validation Buttons (👍 / 👎)
- `border: 1px solid #ebebeb`, white bg, gray text, `border-radius: 8px`
- Hover / active: `border-color: #2b7fff`, `color: #2b7fff`, `background: #eff5ff`

### Comment / Reply
- Comment: `background: #f9f9f9`, `border: 1px solid #ebebeb`, `border-radius: 12px`
- Reply: `margin-left: 2rem` under parent
- Author name: `0.82rem`, 600 weight, `#333333`
- Text: `0.88rem`, `#555555`

### Skeleton Loader
- `background` shimmer: `linear-gradient(90deg, #f0f0f0 25%, #e4e4e4 50%, #f0f0f0 75%)`
- `animation: shimmer 1.5s infinite`

### Spinner
- `36px` circle, `border: 3px solid #ebebeb`, `border-top-color: #2b7fff`
- `animation: spin 0.7s linear infinite`

---

## Layout

- Page shell: `width: min(1160px, calc(100% - 2rem))`, `margin: 0 auto`, `padding: 1.5rem 0 5rem`
- Problem grid: `repeat(3, 1fr)`, `gap: 1rem` → collapses to `1fr` on mobile
- Split panel: `repeat(2, 1fr)`, `gap: 1rem` → collapses to `1fr` on mobile
- Section header: `text-align: center`, `margin: 3.5rem 0 1.75rem`
- Breakpoint: `920px`

---

## What to NEVER do

- No dark backgrounds, dark cards, or dark modals
- No glassmorphism (`backdrop-filter`, semi-transparent dark overlays)
- No orange (`#f8a92f`) anywhere
- No heavy drop shadows (`box-shadow` opacity above `0.12`)
- No `text-transform: uppercase` on body text or headings
- No colored text other than blue (`#2b7fff`) for interactive elements
- No border-radius above `24px` on any element
- No gradient backgrounds on cards (solid colors only)
- No custom one-off inline styles — always use a CSS class
- No extra fonts — Manrope only
