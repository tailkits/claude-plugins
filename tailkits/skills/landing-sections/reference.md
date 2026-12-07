# Tailkits UI: theming reference

## DESIGN.md bridge

`npx @google/design.md export --format css-tailwind DESIGN.md` writes a Tailwind v4
`@theme` block (`--color-primary`, `--radius-lg`, ...). Tailwind emits those as CSS
variables; this block maps them onto the shadcn names the sections read. Load order for
Tailkits UI v2 (the plain names):

```css
@import "tailwindcss";
@import "./tailkits-v2.css";      /* https://tailkits.com/ui/iframe/assets/v2/tailkits-v2.css, or @tailkits/theme-v2 via shadcn */
@import "./design-theme.css";     /* the DESIGN.md export */
```

For v1 (the `v1-` names):

```css
@import "tailwindcss";
@import "./tailkits-theme.css";   /* https://tailkits.com/r/theme.css, or @tailkits/theme via shadcn */
@import "./tailkits-derive.css";  /* https://tailkits.com/r/theme-derive.css (not needed with @tailkits/theme) */
@import "./design-theme.css";     /* the DESIGN.md export */
```

Then, after either, the mappings:

```css
:root {
  --radius: var(--radius-lg);
  --background: var(--color-background);
  --foreground: var(--color-foreground);
  --card: var(--color-card);
  --card-foreground: var(--color-card-foreground);
  --popover: var(--color-popover);
  --popover-foreground: var(--color-popover-foreground);
  --primary: var(--color-primary);
  --primary-foreground: var(--color-primary-foreground);
  --secondary: var(--color-secondary);
  --secondary-foreground: var(--color-secondary-foreground);
  --muted: var(--color-muted);
  --muted-foreground: var(--color-muted-foreground);
  --accent: var(--color-accent);
  --accent-foreground: var(--color-accent-foreground);
  --destructive: var(--color-destructive);
  --border: var(--color-border);
  --input: var(--color-input);
  --ring: var(--color-ring);
  --chart-1: var(--color-chart-1);
  --chart-2: var(--color-chart-2);
  --chart-3: var(--color-chart-3);
  --chart-4: var(--color-chart-4);
  --chart-5: var(--color-chart-5);
}
```

In a shadcn project, put the `:root` mappings into the existing `:root` block in the
global CSS instead of adding a second one, and remove the literal values they replace.
If the DESIGN.md has a dark palette, map it the same way inside `.dark`.

With v2, also set `--tk-font-heading` (headlines) and `--tk-font-sans` (the rest) from the
DESIGN.md's fonts, and check v2's own `--tk-faint`, `--tk-nav-ink` and `--tk-secondary-line`
against the new background; their light and dark values are in `get-documentation
design-tokens`, "Tailkits UI v2".

A DESIGN.md whose colours are not named after shadcn: map by role. `background`/`surface`
to `--background`, body text to `--foreground`, the brand or action colour to
`--primary`, secondary text to `--muted-foreground`, subtle panels to `--muted`,
hairlines to `--border`, error to `--destructive`, extra brand hues to `--chart-1..5`
(they tint the hero gradients).

## Token groups the derive layer computes (v1)

| Group | Tokens | Derived from |
|---|---|---|
| Ink (headlines, icons) | `--tk-ink-strong`, `--tk-ink`, `--tk-ink-soft`, `--tk-ink-muted`, `--tk-ink-faint`, `--tk-title-start/end` | `--foreground`, `--muted-foreground`, `--primary` |
| Text (body, labels) | `--tk-text-strong`, `-heading`, `-soft`, `-faint`, `-placeholder` | `--foreground`, `--card-foreground`, `--muted-foreground` |
| Surfaces and fills | `--tk-surface`, `-2`, `-3`, `-4`, `--tk-fill`, `--tk-fill-strong`, `--tk-switch-off`, `--tk-border-soft/strong` | `--muted`, `--border`, `--foreground` |
| Roles | `--tk-primary-hover`, `--tk-inverse*`, `--tk-brand*`, `--tk-success`, `--tk-destructive-soft` | `--primary`, `--foreground`, `--destructive` |
| Tints | `--tk-tint-1..13`, `--tk-spectrum-1..6`, `--tk-fade-*` | `--chart-1..5` (or `--primary`) washed into `--background` |

Shadows (`--tk-shadow-*`), radii (`--tk-radius-xl/2xl/3xl` = `--radius` x 1.2/1.6/2.4)
and motion (`--tk-duration-*`, `--tk-ease-*`, `--tk-spring-*`) keep their defaults unless
the theme sets them.
