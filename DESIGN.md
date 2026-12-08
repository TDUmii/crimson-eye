---
name: Eye - Crimson
description: Real ASCII Hello Kitty horror portrait with procedural woman and eye themes.
colors:
  void: "#020203"
  portrait-void: "#030304"
  art-void: "#000"
  surface: "#100c0e"
  camera-surface: "#100c0ef5"
  help-surface: "#110d10f5"
  text: "#e2d9d8"
  border: "#46232b"
  panel-border: "#62303e"
  selected: "#39101d"
  selected-border: "#a5485c"
  active: "#621c30"
  focus: "#ec8b9e"
  status: "#f0abb8"
  camera-active-text: "#ffdce3"
  privacy: "#cbb9be"
  message: "#d3bfc3"
  selection: "#6b2135"
  selection-text: "#fff1f4"
typography:
  body: {fontFamily: 'Consolas, "Courier New", monospace', fontSize: "13px", lineHeight: 1.5}
  glyph: {fontFamily: 'Consolas, "Courier New", monospace', fontSize: "9px", fontWeight: 700}
rounded: {button: "3px"}
spacing: {control-gap: "8px", viewport-inset: "16px"}
---
# Design System: Eye - Crimson

## Overview
**Creative North Star: "The Crimson Glyph Portrait".** A black field holds real off-white and crimson ASCII glyphs, led by the subtly animated Hello Kitty horror portrait with one crimson spherical watching eye, a pure-black pupil, and a bottomless empty socket. The smiling woman and single eye remain selectable. Keep the artwork dominant and the Vietnamese controls quiet.
The editable sources are `index.html`, `kitty-face.js`, `hell-face.js`, and `camera-tracking.js`. Kitty uses `assets/kitty-ascii.json`; `assets/hello-kitty-horror.png` is an authoring reference only, never a runtime backdrop.

## Colors
Void backgrounds, muted wine surfaces, and pale text frame the red artwork. Selected controls use the selected fill and brighter border; status, active camera text, privacy copy, messages, and focus use their existing pale pink roles. Text selection has its own wine fill and pale foreground. Kitty's glyph colors follow the approved reference; its iris uses stronger crimson fibers and its pupil stays pure black, with no glyphs or glints even during glitch. The retained woman uses 24-step off-white, crimson, and pink ramps; the original eye themes keep their existing palettes, including brief cyan glitch accents.

## Typography
Use the body monospace stack for every control and message. All themes use bold glyphs in a 168 × 74 grid with 6 × 9 logical-pixel cells. Kitty caches actual `fillText` cells from flattened character/RGB data; its eye comes from the original spherical ASCII renderer. Camera status is 12px, privacy copy 11px; mobile buttons and the theme selector are 12px. Avoid display-font substitutions.

## Layout
Center a responsive 1008:666 artwork, capped at 1200px and fitted to viewport height. Reserve 120px below it for the fixed, centered wrapping toolbar; gaps are 8px. At widths up to 600px, reserve 224px, reduce gaps to 6px and insets to 8px, and shrink the camera panel from 210px to 170px. Short desktop viewports (height up to 500px) use a 112px reserve and 180px camera panel.
Help sits at the top center (maximum 570px); camera status sits at the top right. Preserve safe-area clearance below the toolbar.

## Elevation & Depth
Panels use translucent dark fills and thin wine borders without shadows. Every watching eye uses the original spherical ASCII projection, lighting, iris shading, reflections, and gaze parallax. Kitty adds a stronger recessed iris annulus around its bottomless black pupil. Its empty left socket uses asymmetric receding glyph walls, an offset vanishing point, and a pure-black inner core; the depth toggle changes the wall profile. Keep interface chrome flat.

## Shapes
Buttons and the native selector have restrained corners; panels are rectangular. Kitty translates the white cat head, red bow, thin whiskers, cut ear, bitten ear, blood trails, and claw scratches into real glyphs. Its viewer-left socket stays bottomless and empty; the viewer-right eye survives. The woman retains a rounded human crown, long hair, cheek planes, narrow nose, arched brows, and broad toothy smile. Bilateral eyelid clips hold unmirrored eyes that look in the same direction; branching blood vessels rotate with them.

## Components
Buttons have 44px minimum height, 6px 12px padding, a 1px border, visible hover/pressed/active states, and a 2px focus outline offset 3px. Toolbar toggles expose pressed state; help exposes expanded state. Controls fade after 3.4 seconds of inactivity and remain available during keyboard focus, camera activity, help, or camera errors.
The accessible native `#themeSelect`, labelled “Chủ đề”, has a 44px minimum target and three options: `kitty` (Hello Kitty kinh dị, default), `woman` (Phụ nữ cười), and `eye` (Mắt Crimson). M switches between the single eye and the last selected face within the current page session; native select keyboard behavior is preserved. If Kitty's glyph data cannot initialize, the woman is the fallback and Kitty is disabled with a visible message.
Pointer/touch aims and clicks blink. Shortcuts: C camera, M face/eye, Space pause, D demo, G glitch, B blink, arrows gaze, +/- pupil size, R reset, 3 depth, F fullscreen, P PNG, H help, Esc close help.
Visible HTTPS/localhost page entry requests camera once; a saved browser grant opens it immediately, otherwise the browser asks for permission. File entry stays offline without requesting camera. States are off, requesting, loading, searching, tracking, and error, with Vietnamese live status, cancel/stop, and a collapsed mirrored preview. Detection follows the largest face locally, requests no microphone, and does not record or upload frames; stop releases tracks, and hiding/leaving the page stops capture. After losing a face for 700ms, gaze returns to center.
Motion uses spring gaze, blinks, optional demo, and glitch. The shared ASCII eye is rendered first, then composited into Kitty's fixed right socket. Local text-built groups move its mouth with up to 7.5% gape, 3.1px corner curl, and brief cheek twitches up to 2.4px on a 5.8-second cycle; sparse wound-glyph substitutions run at 8Hz only with glitch enabled. The head silhouette, eye coordinates, and empty left pit remain fixed, without image or scene warp. Pause freezes animation time. Reduced motion starts paused with demo/glitch off and suppresses all Kitty face-position and wound-glyph changes even after manual resume; it also suppresses woman breathing and removes the toolbar fade transition. Keep pause available.
After editing feature code, run `node tools/build-web.cjs` to embed all three modules and the glyph JSON in the self-contained `index.html`. After changing the concept reference, first run `python tools/bake-kitty-ascii.py` (Pillow is authoring-only), then rebuild. Kitty loads no PNG or image at runtime; detection assets remain in `assets/face-tracking/`.

## Do's and Don'ts
- Do preserve real ASCII glyph rendering, Kitty's reference silhouette, crimson spherical iris, pure-black pupil, bottomless socket depth, restrained local face motion, readable controls, and clearly visible camera state.
- Don't put glints or glyphs in Kitty's pupil, fill its empty left socket, use the reference image as a runtime backdrop or warp, move the whole head, bypass reduced-motion safeguards, replace the retained woman silhouette, or bypass the browser's camera permission.
