// Shared helpers for character-theme header flair.
//
// The <ThemeFlair> wrapper in index.jsx renders each module inside a ".flair-lane"
// that is absolutely positioned to fill the header box, clips to it (overflow
// hidden), and sits BEHIND the header controls (z-index below them). So a module
// only has to:
//   - fill that lane (position: absolute; inset: 0) — never position: fixed,
//   - keep every moving part inside a ~50px-tall, full-width band,
//   - follow a pass/rest rhythm so it isn't in constant motion.
//
// Because the lane is behind the controls and the header paints its own
// background, modules must NOT restyle or recolor anything that looks like a
// control — just animate within the empty header space.

// Base root rule. Every module's root element uses className `${id}-flair`.
export function rootCss(id) {
  return `.${id}-flair{position:absolute;inset:0;overflow:hidden;pointer-events:none;}`;
}

// Wrap rules in a prefers-reduced-motion block (used to park animations into a
// static, tasteful pose).
export function reducedMotion(css) {
  return `@media (prefers-reduced-motion: reduce){${css}}`;
}

// Suggested rhythm: one clear pass, then a long rest. A ~16s cycle with the
// figure visible for ~4s (25%) reads well without distracting while typing.
export const CYCLE = '16s';
export const PASS_FRACTION = 0.25;
