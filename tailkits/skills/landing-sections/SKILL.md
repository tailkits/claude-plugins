---
name: landing-sections
description: Builds landing, marketing and pricing pages from Tailkits UI sections (hero, features, pricing, testimonials, FAQ, CTA, footer and more). Picks sections through the Tailkits MCP server, installs them with the @tailkits shadcn registry or pastes the HTML when the project has no shadcn, sets up the Tailkits UI v2 theme or follows the user's DESIGN.md or shadcn theme, and checks accessibility and motion. Use when the user asks for a landing page or a section such as a hero, pricing table, FAQ or testimonials, mentions Tailkits or @tailkits, or wants sections that follow their DESIGN.md or shadcn theme.
---

# Tailkits UI landing sections

Tailkits UI v2 is 400 Tailwind CSS v4 sections (58 of them free) in 36 categories, in one
design language: a serif headline, paper and ink colours, a light and a dark value for every
colour. Every interface colour is a class that reads a CSS variable with a shadcn/ui name
(`bg-background`, `text-muted-foreground`, `bg-primary`), so one theme restyles every section.
v1, the earlier library (237 sections), stays available under `v1-` names for projects built
with it, and each Tailkits template has its own categories. Work in this order: pick, detect,
install, theme, fix accessibility, check motion, verify.

## 0. Access

- The MCP server `tailkits` (from this plugin) and the Pro registry items both use the
  account token from https://tailkits.com/ui/mcp-setup/ in the `TAILKITS_TOKEN`
  environment variable. If an MCP call or `shadcn add` answers 401, the token is missing
  or revoked; 403 means the plan is not active. Tell the user exactly that and stop; do
  not retry with other URLs.
- Without a token, only the free sections work: v2's 58 free ones by their plain name
  (`@tailkits/hero-2`) and v1's free copies (`@tailkits/free-hero-1`). `meta.access`
  (`free`/`pro`) in https://tailkits.com/r/registry.json says which. The free MCP at
  https://tailkits.com/mcp searches all sections without an account.

## 1. Pick sections (MCP)

1. `list-categories` once. The names tell the three sets apart:
   - plain (`hero`, `pricing`, `faq`): **v2**, the current library. Use it by default.
   - `v1-` and the name (`v1-hero`): **v1**. Use it only when the project already uses v1
     (it has `components/tailkits/v1-*.tsx` or `free-*.tsx`, or imports `tailkits-theme.css`)
     or the user asks for it.
   - the template's name and the kind (`linden-hero`): a template's sections, in that
     template's look, when the user wants it.
   Build one page from one set: v1 and v2 read different themes and do not match.
2. For each role the page needs, `list-components-of-category` and choose by
   `description` (v2's say the layout, the ground colours and what the screenshot shows),
   not by number. A typical page: `navbar`, `hero`, `logo-cloud`, `features` or
   `bento-grid`, `how-it-works`, `testimonial`, `pricing`, `faq`, `call-to-action`,
   `footer`. Use only the roles the user's content supports.
3. `get-component` for each pick to read its markup before committing to it. Prefer
   sections whose structure fits the user's real content (number of plans, features,
   logos) over ones that need heavy surgery.
4. `get-introduction` once for v2's setup (theme, fonts, dark mode, container queries);
   `get-documentation` with `design-tokens` for the variable names.

Name mapping between the MCP and the registry: the component's id is its registry name.
MCP `hero` + `2` (id `hero-2`) is `@tailkits/hero-2`, v2's; `v1-hero` + `2` is
`@tailkits/v1-hero-2`; `linden-hero` + `2` is `@tailkits/linden-hero-2`. Never mix v1 and
v2 for one page.

## 2. Detect the project

- `components.json` at the root (shadcn/ui) and React: use the registry (step 3).
- React without shadcn: offer `npx shadcn@latest init`; if the user declines, use the
  HTML path and convert, or fetch the item JSON and take `files[0].content`.
- Anything else (plain HTML, Astro, Vue, Laravel Blade, ...): HTML path (step 4).
- Tailwind CSS v4 is required either way. On Tailwind v3, tell the user: the sections use
  v4's container queries, `@theme` and `@custom-variant`.

## 3. Install with the @tailkits registry (shadcn projects)

1. Add the registry to `components.json` (keep existing keys):
   ```json
   "registries": {
     "@tailkits": {
       "url": "https://tailkits.com/r/{name}.json",
       "headers": { "Authorization": "Bearer ${TAILKITS_TOKEN}" }
     }
   }
   ```
   Free-only users (no token): `"@tailkits": "https://tailkits.com/r/{name}.json"`. The
   CLI refuses to run while a header references an unset variable.
2. Make sure `TAILKITS_TOKEN` is set: the CLI reads `.env.local`/`.env`. Never write the
   token into `components.json`, never print it, and check `.env.local` is gitignored.
3. `npx shadcn@latest add @tailkits/hero-2 @tailkits/pricing-3 ...` (one command for all
   picks). Each v2 block pulls `@tailkits/theme` and `@tailkits/theme-v2-base`: the names
   a v2 section reads. The project's own colours and fonts stay as they are, so the
   sections follow the user's theme. v2's own look, as the previews on tailkits.com show
   it, is step 5.
4. Files land in `components/tailkits/<name>.tsx`, each `export default function`
   (`Hero2` in `hero-2.tsx`, `V1Hero2` in `v1-hero-2.tsx`). Import them into the page in
   order. A v2 section with behaviour (tabs, toggles, a carousel, a billing switch) is a
   client component (`"use client"`): it keeps the HTML version's script as a string and
   runs it from an effect once the section is mounted, so it works on a server-rendered
   page, after a client-side navigation and in a client-rendered app. When you edit its
   markup, keep the `ref` on the root element and the effect. Sections without behaviour
   are server components.
5. v2's look and its fonts: `npx shadcn@latest add @tailkits/theme-v2`, in a command of
   its own (`https://tailkits.com/r/theme-v2.json` where the namespace is not set up). It
   **replaces the project's light and dark values** with v2's and installs v2's two fonts,
   Newsreader (headlines) and Inter, as the packages `@fontsource-variable/newsreader` and
   `@fontsource-variable/inter`, imported at the top of the global CSS and served from
   the project itself. In a project that already has its own theme, ask before adding it;
   without it the sections keep the project's colours, `--font-sans` and `--font-heading`.
6. v1 blocks (`@tailkits/v1-*`) pull `@tailkits/theme` only, which derives v1's `--tk-`
   shades from the project's own shadcn colours; `@tailkits/theme-classic` gives v1's
   original palette.

## 4. HTML path (no shadcn)

1. v2: save https://tailkits.com/ui/iframe/assets/v2/tailkits-v2.css as `tailkits-v2.css`
   and import it right after Tailwind: `@import "tailwindcss"; @import "./tailkits-v2.css";`.
   Fonts: copy `Newsreader-Latin.woff2`, `Newsreader-Italic-Latin.woff2` and
   `Inter-Latin.woff2` from https://tailkits.com/ui/iframe/assets/v2/fonts/ into the
   site's `/fonts/` folder with `OFL-Newsreader.txt` and `OFL-Inter.txt` (the theme's
   `@font-face` rules read `/fonts/<file>`). Without them the text uses system fonts.
   v1: `tailkits-theme.css` from https://tailkits.com/r/theme.css instead, and
   https://tailkits.com/r/theme-derive.css after it to follow an existing theme.
2. Paste the HTML from `get-component`: one root element and, in some v2 sections, a short
   `<script>` after it. Keep the script with its markup (it finds its own section through
   `data-tk-section`), or port it to the framework.
3. Images: the code names its sample pictures at tailkits.com
   (`https://tailkits.com/ui/v2/shots/<file>`, v1
   `https://tailkits.com/ui/iframe/assets/img/<file>`), so they show wherever the code is
   pasted. Replace them with the user's pictures, or copy the files in if they stay.
4. Convert to the target syntax carefully (`class` to `className` in JSX, `:class` in
   Vue, ...). Do not change classes while converting: v2's arbitrary values
   (`shadow-[inset_0_0_0_1px_var(--border)]`, `@min-[860px]/hero:grid-cols-2`) are
   deliberate.

## 5. Apply the user's design

Order of preference: the user's DESIGN.md, then their existing shadcn theme, then the
Tailkits defaults. Never restyle sections by swapping token classes for palette classes
or hex values: change the variables.

- **v2's own look** (the default): `@tailkits/theme-v2` on the registry path (step 3.5);
  nothing more on the HTML path, where `tailkits-v2.css` carries it.
- **The user's shadcn theme or DESIGN.md with v2**: on the registry path leave
  `@tailkits/theme-v2` out, and the blocks read the project's own values; on the HTML
  path load the user's values after `tailkits-v2.css`. v2 reads the shadcn names (`--background`,
  `--foreground`, `--card`, `--primary`, `--secondary`, `--muted-foreground`, `--border`,
  `--accent` for the focus outline, `--radius`), plus `--tk-font-heading` and
  `--tk-font-sans` for type and a few `--tk-` names (`--tk-faint`, `--tk-nav-ink`,
  `--tk-secondary-line`, the placeholder and avatar fills): check those against the new
  ground. A DESIGN.md export maps onto the shadcn names with the bridge in
  [reference.md](reference.md).
- **v1**: `@tailkits/theme` (or `theme-derive.css`) derives the `--tk-` shades from the
  shadcn variables, so a shadcn theme needs nothing more; the bridge in reference.md
  feeds a DESIGN.md export into it.
- Dark mode, in both: the `.dark` class on an ancestor.
- A section's own picture colours (v2's soft-focus blooms, a drawn screen) are variables
  on its root with a `dark:` value next to each: change them there, not in the theme.

## 6. Accessibility (do this for every page)

The sections are visual templates. Before you finish:

- **Headings**: keep exactly one `<h1>` per page (the hero's headline) and make other
  section titles `<h2>`, card titles `<h3>`, keeping the classes. Most v2 sections have
  real headings, some have none; most v1 titles are styled `<div>`s.
- **Landmarks**: one `<header>`/`<nav>` with `aria-label`, wrap sections in `<main>`,
  one `<footer>`. The document has `lang`.
- **Links and buttons**: replace every `href="#"` with a real URL or turn it into a
  `<button type="button">`. Icon-only controls keep their `aria-label`; decorative icons
  keep `aria-hidden="true"`.
- **Images**: real `alt` text for content images (logos: the company name; avatars: the
  person); `alt=""` for decoration. Keep `width`/`height` or an aspect class to avoid
  layout shift. Below-the-fold images get `loading="lazy"`. Replace v2's framed
  placeholders with the product's own pictures.
- **Forms**: every input has a visible `<label>` or `aria-label`, the right `type` and
  `autocomplete`; error text is linked with `aria-describedby`.
- **Contrast**: v2's default theme passes WCAG AA for its text colours in light and dark.
  On v1's default palette, small text in `text-tk-text-faint`, `text-tk-success`,
  `text-tk-destructive-soft` and white on `bg-tk-brand` is below 4.5:1. After theming,
  check text and button pairs against WCAG AA.
- **Focus**: keep visible focus styles (`focus-visible:`); never remove outlines without
  a replacement.
- **Embeds**: `<iframe>` gets a `title`.
- Interactive pieces: v2's ship with a small script; check that keyboard use works and
  states are announced (`aria-expanded`, `aria-selected`, `aria-pressed`). v1's ship as
  static markup: wire them with real state and ARIA, or remove them; do not leave
  controls that do nothing.

## 7. Motion

Rules, in priority order:

1. Respect `prefers-reduced-motion`. v2's animated sections already stop under it; v1's
   token durations collapse to 0.01ms. Any keyframe animation you add must be
   `motion-safe:animate-...` or paired with `motion-reduce:animate-none`.
2. Animate `transform` and `opacity` only (colours and shadows for hovers are fine).
   Never animate `width`, `height`, `top`/`left`, margins or padding.
3. In v1 sections use the tokens, not literals: `duration-(--tk-duration-fast|base|slow)`,
   `ease-tk-standard` (state changes), `ease-tk-emphasized` (entrances), `ease-tk-exit`
   (leaving), `ease-tk-spring-gentle` / `-snappy` with `--tk-spring-*-duration`.
4. Entrances run once, travel 8 to 16px, and stagger by at most 60ms per item. Nothing
   that matters waits for an animation.
5. Nothing loops for more than 5 seconds without a pause control, and nothing flashes
   more than 3 times per second.

Run the checker on the files you changed:
`node ${CLAUDE_PLUGIN_ROOT}/skills/landing-sections/scripts/motion-check.mjs <files or dirs>`.
It exits 1 on errors (unguarded animations, layout-property keyframes) and lists
warnings (literal durations and easings).

## 8. Verify

1. Build the project (`npm run build` or the project's equivalent) and fix type errors.
2. Open the page at 1280px and 390px wide, light and dark; check that sections stack,
   nothing overflows horizontally, and images and fonts load. v2 sections lay out by
   their container's width: one placed in a narrow column shows its phone layout.
3. Run the motion check and re-read the accessibility list above.
4. Tell the user which sections you used (registry names), what you changed in them,
   and which theme they follow.
