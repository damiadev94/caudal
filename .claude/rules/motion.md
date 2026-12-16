---
paths:
  - "src/**/*.{ts,css,astro,glsl}"
---

# Motion rules

- Read the scene in `docs/SCENES.md` before touching its code. If code and scene disagree, stop and ask.
- Animate `transform`, `opacity`, `clip-path`, or canvas. Never layout properties.
- Kill timelines, triggers, and render loops on unmount. Recalculate on resize and after fonts load.
- Pause loops offscreen and in hidden tabs. Cap `devicePixelRatio` at 1.5.
- Load WebGL and heavy media lazily, client-side only, with a poster in place and no layout shift.
- `prefers-reduced-motion` shows the final state with all content.
- Text, links, and forms stay in HTML, focusable and in reading order.
- Nothing essential depends on hover. Touch gets its own gesture.
- Never block or hijack native scrolling. Anchors, keyboard, and back must work.
- Build each new effect on an isolated route first. Integrate it after seeing it run on desktop and on a phone.
