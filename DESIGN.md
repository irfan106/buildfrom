# BuildFrom design system

Tokens live in [`apps/frontend/src/styles/design-tokens.css`](apps/frontend/src/styles/design-tokens.css) and are the source of truth. This file explains how to use them.

## The idea

White pages, navy ink, and a ribbon of blue, coral and amber silk running behind them. The ribbon is the one loud thing. Everything in front of it stays quiet and has room to breathe.

The same silk shows demand: the longer a bar or arc, the further it runs from blue into amber. Numbers are drawn, not only printed. One dot is one person who voted, one thread is one person on a waitlist.

Light theme only.

## Color

| Token | Use |
| --- | --- |
| `--surface` | Page background, panels, inputs |
| `--canvas` | Pale blue tint: footer, row hovers, side columns |
| `--surface-2` | Quiet fills: badges, bar tracks, vote circles |
| `--ink`, `--ink-2`, `--ink-3` | Headings, body text, secondary text |
| `--line`, `--line-strong` | Panel borders and dividers, control borders |
| `--action`, `--action-hover` | Main buttons. Navy, blue on hover |
| `--brand`, `--brand-tint` | Links, focus, selected states |
| `--demand`, `--demand-tint` | Votes and scores |
| `--silk`, `--silk-*` | The ribbon, demand bars and the logo only. Never text or buttons |
| `--alert` | Unread counts |
| `--hue-0` to `--hue-6` | Avatars, project tiles and category dots, through `hueClass()` |
| `--success`, `--warning`, `--danger` | Status only |

No hex values in component CSS. SVG stops and fills in TSX are the exception.

## Type

Mona Sans for everything. Headlines and big numbers use its width axis (`font-stretch: var(--wide)`), bold weight and tight tracking. Body text is regular width. Headings are sentence case. Use `tabular-nums` only in tables.

## Shape and depth

- Everything you press or type into has full round ends: `--radius-pill`. That covers buttons, inputs, search, tabs, chips and menu items.
- Everything that holds content has soft corners: panels `--radius-xl`, large panels and dialogs `--radius-2xl`. Text areas also use `--radius-xl`.
- Circles are for people, rounded squares are for projects. See `Avatar`.
- Panels have a hairline border and `--shadow-panel`. The homepage explorer and the sign-in form use `--shadow-lift`. Menus and dialogs use `--shadow-pop`. Panels are never tilted.

## Layout

- Page width `min(var(--max-w), 100% - 2.5rem)`, 1200px at most.
- Breakpoints: 920px (columns stack, menu becomes a drawer) and 640px (phone spacing).
- The navbar is clear at the top of a page and turns white once content scrolls under it.
- Working lists are one panel with divided rows. Keep a row to a title, two lines of text and three facts. Tags belong in the filters and on the detail page.
- The homepage is looser than the rest: large type, open sections, few facts for each item.
- Problem and project pages open with one large panel, `.detail-head`: the words on the left, the number that matters and its main button on the right. Below it, `.detail-body` is a main column with a side column of plain lists.

## Components

| Need | Use |
| --- | --- |
| Ribbon behind a page | `Silk`, mounted once in `App.tsx`. Moves on home and sign-in, still elsewhere |
| Compare a number with the biggest one | `SilkMeter` |
| Validation score, large | `ScoreArc` |
| A count of people, drawn | `PeopleDots`. Say on the page what one dot stands for |
| A waitlist, drawn as silk | `Threads`: one thread per person |
| What a score is made of | `ScoreRows` |
| A count over the last 30 days | `DailyBars` |
| Button or link that looks like one | `Button` |
| Vote, save, share | `ProblemActions` |
| Problem in a list | `ProblemDemandRow` inside `.problem-list` |
| Project in a list | `ProjectDemandRow` inside `.problem-list`, with `foot` for the person's own facts and buttons. `ProjectShowcase` on the homepage |
| Idea on a problem | `IdeaCard` inside `.problem-list` |
| Project updates | `ProjectTimeline`, with one `ProjectUpdateCard` per update |
| Person or project mark | `Avatar` |
| Category | `.cat` plus `hueClass(category)` |
| Person in the builders list | `BuilderCard` in `.builder-cards` |
| Tabs, sorting, filters | `.tabs` and `.tab` inside `.list-bar`, with `.filter-pills` above for categories or skills |
| Form or table block | `.panel` |
| Terms, privacy and other policies | `PolicyPage`. Add new ones to `lib/policies.ts` |
| Searched words in results | Pass `query` to the row or card, which marks them with `Marked` |
| Dropdown | `Select`. Never a native `<select>`, whose menu the browser draws |
| Dialog | `Modal` |
| Nothing to show, or an error | `EmptyState`: words on the left, the way forward on the right. Pass `page` when it is the whole page. On personal pages put `ProjectSuggestions` or `ProblemSuggestions` under it |
| A page with a person's own things | `AccountNav` above the title |
| Pick one or many in a form | `Choices`. Options with a `sub` line become boxes, the rest are pills |
| A long form | `.form-with-aside`, titled `.form-section` parts, and a live preview made from the real list component in `.form-aside` |
| Loading | `ProblemListSkeleton`, `ListSkeleton` |

## Words

- Name the action: "Post this problem", "Download CSV". Not "Submit".
- A toast repeats the verb of the button that caused it.
- Errors say what happened and what to do next.
- Say "vote" for the count on a problem and "waitlist" for signups on a project.

## Avoid

- Made-up data. Every number and chart comes from the API
- Gradients other than the silk, gradient text, glass effects, dark sections, decorative icons
- Small labels above headings, middle dots between facts, arrows after link text
- Inline `style`, emoji in the interface
- Scroll and entrance effects on every section. Motion is for the ribbon, the bars and answering what someone did

## Accessibility

- Text contrast of at least 4.5:1 on its own background. Long text never sits on the full-strength ribbon
- Drawn numbers are hidden from screen readers and the number is written next to them
- Visible focus on everything interactive
- One `h1` per page. `App.tsx` provides the single `main` element, so pages use `div`
- `prefers-reduced-motion` stops the ribbon and is handled for the rest in `base.css`
