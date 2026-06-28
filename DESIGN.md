# Design Brief

## Direction

Badger — Industrial battery plant management dashboard with functional clarity and manufacturing authenticity.

## Tone

Utilitarian-industrial aesthetic that prioritizes information density and operational clarity without sacrifice of visual professionalism.

## Differentiation

Warm, metal-inspired palette grounded in manufacturing reality, avoiding generic tech blues while maintaining professional authority.

## Color Palette

| Token      | OKLCH              | Role                           |
| ---------- | ------------------ | ------------------------------ |
| background | 0.98 0 0           | Clean light base               |
| foreground | 0.18 0 0           | High-contrast text             |
| card       | 1 0 0              | Content containers             |
| primary    | 0.65 0.15 40       | Warm steel/industrial accent   |
| secondary  | 0.55 0.12 35       | Deep warm neutral              |
| accent     | 0.72 0.18 45       | Warm highlight for CTAs        |
| muted      | 0.92 0.02 0        | Subtle backgrounds             |
| pending    | 0.72 0.18 80       | Yellow status (orders waiting) |
| production | 0.65 0.16 240      | Blue status (active work)      |
| completed  | 0.68 0.15 142      | Green status (finished)        |
| shipped    | 0.68 0.14 35       | Orange status (dispatched)     |

## Typography

- Display: Space Grotesk — Large titles, section headers, emphasis
- Body: General Sans — Main text, labels, controls
- Scale: hero `text-4xl font-bold`, h2 `text-2xl font-semibold`, label `text-sm font-medium`, body `text-base`

## Elevation & Depth

Subtle shadow hierarchy with minimal elevation; borders and background shifts define zones more than depth.

## Structural Zones

| Zone    | Background        | Border                   | Notes                                      |
| ------- | ----------------- | ------------------------ | ------------------------------------------ |
| Header  | `bg-card`         | `border-b border-border` | Navigation, logo, user controls            |
| Content | `bg-background`   | —                        | Main dashboard area with alternating cards |
| Sidebar | `bg-muted/30`     | `border-r border-border` | Role-based navigation menu                 |
| Footer  | `bg-card`         | `border-t border-border` | Status, release info, secondary actions    |

## Spacing & Rhythm

Section gaps use `gap-6` to `gap-8`; card padding `p-6`; micro-spacing `px-3 py-2` for form controls. Alternating `bg-muted/20` for every other row in tables.

## Component Patterns

- Buttons: Rounded `rounded-lg`, warm primary fill with contrasting text, hover state darkens primary by 0.05 L.
- Cards: Light `bg-card` with `rounded-lg`, subtle `shadow-sm` border, flat design emphasis.
- Badges: Inline status pills with role-specific colors (pending=yellow, production=blue, completed=green, shipped=orange), rounded `rounded-full`.
- Forms: Clean inputs with `border-border`, focus rings in primary accent.

## Motion

- Entrance: Staggered fade-in for card lists, 200ms per item.
- Hover: Button color shift 150ms ease-in-out; card subtle lift via opacity increase on shadow.
- Decorative: Minimal; pulse effect on active production status only.

## Constraints

- No gradients on backgrounds (maintain functional clarity).
- No decorative animations beyond status pulses.
- Status colors always use semantic role (pending, production, completed, shipped).
- Form density prioritized; group related fields.
- Avoid transparency except for hover states and muted section backgrounds.

## Signature Detail

Warm, slightly desaturated status badge color palette (yellow/blue/green/orange) that reflects real manufacturing workflows without pastels or high-saturation digital colors.
