# Scroll animation on every section (project rule 3 — must follow)

Every section fades and slides in when it enters the viewport.

- Wrap each section in `<Reveal>` from `src/components/Reveal.jsx`: page header, toolbar, KPI, card,
  schedule row, table row (`<Reveal as="tr">`), list item (`<Reveal as="li">`), and form card
  (`<Reveal as="form">`).
- Use `delay={i}` for a stagger inside lists. It is capped at 8 steps of 60ms.
- `PageHeader` and `Kpi` in `components/common.jsx` already use `Reveal`. Do not wrap them again.
- Reveal animates once, on mount. Pages remount on navigation (`key={route}` in `App.jsx`), so the
  animation plays when a page opens, not on every re-render. Keep that `key`.
- Never hand-roll another animation system (no other IntersectionObserver, no animation library).
- `prefers-reduced-motion: reduce` must show the content without animation. `Reveal` and the
  `.reveal` CSS in `styles/base.css` already handle this.
- Content must stay visible when printing (`.reveal` is forced visible in the print CSS).
- Do not use a CSS class named `.me`, `.in` or `.reveal` for anything else: a clash with the
  top-nav `.me` button already caused a layout bug once.
