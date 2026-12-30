# StayBuddy design system

Use [tokens.css](frontend/src/tokens.css) for values and [index.css](frontend/src/index.css) for shared component rules. Keep future pages on this system. Reuse semantic variables and avoid page-specific palettes, font imports and theme branches.

## Appearance

The only preferences are Light, Dark and System. The document reads `stay-theme` before first paint. Theme.jsx keeps the root data-theme attribute in sync across tabs. CSS color-scheme and light-dark() resolve System automatically in modern browsers.

Tailwind v4 exposes the same variables through @theme inline. Use utilities such as `bg-canvas`, `bg-card`, `text-ink`, `bg-brand`, `text-on-brand`, `hover:bg-brand-hover` and `bg-selected`. Use font-sans for Inter.

| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | #F7F6F2 | #111824 |
| `--card` | #FFFFFF | #1A2433 |
| `--surface` | #EFEEE9 | #222E40 |
| `--text` | #182338 | #F2F5FA |
| `--secondary` | #526073 | #B2BED0 |
| `--muted` | #64748B | #94A3B8 |
| `--primary` | #2456CF | #8EACFF |
| `--royal` | #1D46AD | #ADC2FF |
| `--cyan` | #0891B2 | #22D3EE |
| `--wash` | #E8EEFC | #263858 |
| `--border` | #DDDCD5 | #344156 |
| `--control-border` | #82847F | #74859C |
| `--on-primary` | #FFFFFF | #111824 |
| `--success` | #166344 | #86E2BB |
| `--success-bg` | #E1F4E9 | #163D35 |
| `--warning` | #814700 | #FFD390 |
| `--warning-bg` | #FFF0CE | #473419 |
| `--error` | #A32736 | #FFA8B0 |
| `--error-bg` | #FCE6E9 | #482532 |
| `--accent-text` | #07657B | #83E8F8 |
| `--accent-bg` | #DDF4F7 | #153B4A |
| `--cancellation-requested` | #924013 | #FFC298 |
| `--cancellation-requested-bg` | #FFE9D9 | #4B2D22 |

Use bg for the canvas, card for primary surfaces, surface for secondary areas and wash for selections. Links and focus use primary. Royal is the hover color. Pair primary with on-primary (6.35:1 light and 8.05:1 dark). Reserve cyan for graphic accents. Use accent-text on accent-bg for small labels.

Use secondary for supporting copy. Light muted measures 4.76:1 on white and 4.40:1 on the canvas, so use it only on white in light mode. Use control-border for input outlines and border for subtle dividers. Keep keyboard focus visible.

## States

Use each foreground with its matching -bg variable. Always include a readable status label.

| Status | Token | Pair |
| --- | --- | --- |
| Pending | `--pending` | warning |
| Confirmed | `--confirmed` | success |
| Cancelled | `--cancelled` | error |
| Partially occupied | `--partial` | royal on wash |
| Fully booked | `--full` | secondary on surface |
| Cancellation requested | `--cancellation-requested` | dedicated pair above |

Destructive buttons use white on danger-fill (#AD2537), changing to danger-hover (#8E1929). For photos use inverse white on photo-label (#111824 at 84% opacity). Overlay uses the same base at 62%. Check contrast against actual photography.

## Typography

Use the bundled Inter variable font with system fallback. Weights are regular 400, medium 500, semibold 600 and bold 700. Body line height is 1.5 and headings use 1.2.

| Role | Token suffix after --type- | Size in px |
| --- | --- | --- |
| Homepage headline | hero | 44–52, mobile 32–44 |
| Public heading | page | 32–36 |
| Dashboard heading | dashboard | 26–30 |
| Section heading | section | 20–24 |
| Card heading | card | 16–18 |
| Lead / body / navigation | lead / body / ui | 16 / 15 / 14 |
| Metadata / small label | meta / label | 13 / 12 |

## Dimensions

Use `--space-N` where N is 1, 2, 3, 4, 5, 6, 8, 10, 12 or 16. Each unit is 4px. The default gap and card inset are 20px, dropping to 16px at 1023px and below. At 767px and below the gap becomes 12px.

| Element | Token | Size in px |
| --- | --- | --- |
| Navbar / sidebar | --navbar / --sidebar | 64 high / 240 wide |
| Button / input | --button / --input | 40 / 42 high |
| Small radius / control | --radius-sm / --radius-control | 8 / 10 |
| Card / dialog radius | --radius / --radius-dialog | 12 / 16 |

Use --shadow for resting surfaces (0 1px 3px) and --lift for elevated surfaces (0 4px 16px). Keep compact buttons within 38–42px. Allow multiline controls to grow. Check new components in all three preferences, at narrow widths and with keyboard navigation.
