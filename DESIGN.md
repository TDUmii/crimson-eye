---
name: Eye - Crimson
description: Procedural ASCII eye and smiling horror portrait.
colors:
  void: "#020203"
  portrait-void: "#030304"
  surface: "#100c0e"
  text: "#e2d9d8"
  border: "#46232b"
  selected: "#39101d"
  selected-border: "#a5485c"
  active: "#621c30"
  focus: "#ec8b9e"
  status: "#f0abb8"
typography:
  body: {fontFamily: 'Consolas, "Courier New", monospace', fontSize: "13px", lineHeight: 1.5}
  glyph: {fontFamily: 'Consolas, "Courier New", monospace', fontSize: "9px", fontWeight: 700}
rounded: {button: "3px"}
spacing: {control-gap: "8px", viewport-inset: "16px"}
---
# Design System: Eye - Crimson

## Overview
**Creative North Star: "The Crimson Glyph Portrait".** A black field holds procedural off-white and crimson glyphs: one sculpted eye or a woman with long hair and an unsettling smile. Keep the artwork dominant and the Vietnamese controls quiet. The implemented sources are `index.html`, `hell-face.js`, and `camera-tracking.js`.

## Colors
Void backgrounds, muted wine surfaces, and pale text frame the red artwork. Selected controls use the selected fill and brighter border; status and focus have distinct pink accents. Portrait glyph brightness uses 24-step off-white, crimson, and pink ramps; eye rendering has its own procedural palette, including brief cyan glitch accents.

## Typography
Use the body monospace stack for every control and message. Artwork uses bold glyphs in a 168 × 74 grid with 6 × 9 logical-pixel cells. Camera status is 12px, privacy copy 11px; mobile buttons are 12px. Avoid display-font substitutions.

## Layout
Center a responsive 1008:666 artwork, capped at 1200px and fitted to viewport height. Reserve 120px below it for the fixed, centered wrapping toolbar; gaps are 8px. At widths up to 600px, reserve 174px, reduce gaps to 6px and insets to 8px, and shrink the camera panel from 210px to 170px. Short desktop viewports (height up to 500px) use a 112px reserve and 180px camera panel.
Help sits at the top center (maximum 570px); camera status sits at the top right. Preserve safe-area clearance below the toolbar.

## Elevation & Depth
Panels use translucent dark fills and thin wine borders without shadows. Artwork depth comes from spherical eye projection, lighting, iris shading, reflections, and gaze parallax. Keep interface chrome flat.

## Shapes
Buttons have restrained corners; panels are rectangular. The portrait uses a rounded human crown, long hair, cheek planes, a narrow nose, arched brows, and a broad toothy smile. Bilateral eyelid clips frame two unmirrored eye images so both pupils follow the same direction; branching blood vessels rotate with the eyeballs.

## Components
Buttons have 44px minimum height, 6px 12px padding, a 1px border, visible hover/pressed/active states, and a 2px focus outline offset 3px. Toolbar toggles expose pressed state; help exposes expanded state. Controls fade after 3.4 seconds of inactivity and remain available during keyboard focus, camera activity, help, or camera errors.
Pointer/touch aims and clicks blink. Shortcuts: C camera, M portrait, Space pause, D demo, G glitch, B blink, arrows gaze, +/- pupil size, R reset, 3 depth, F fullscreen, P PNG, H help, Esc close help.
The woman portrait is the default. Visible HTTPS/localhost page entry requests camera once; a saved browser grant opens it immediately, otherwise the browser asks for permission. File entry stays offline without requesting camera. States are off, requesting, loading, searching, tracking, and error, with Vietnamese live status, cancel/stop, and a collapsed mirrored preview. Detection follows the largest face locally, requests no microphone, and does not record or upload frames; stop releases tracks, and hiding/leaving the page stops capture. After losing a face for 700ms, gaze returns to center.
Motion uses spring gaze, blinks, subtle breathing, optional demo, and glitch. Reduced-motion preference starts paused with demo/glitch off, suppresses portrait breathing, and removes the toolbar fade transition. Keep pause available.
After editing either feature module, run `node tools/build-web.cjs` to refresh its embedded copy in `index.html`; detection assets remain in `assets/face-tracking/`.

## Do's and Don'ts
- Do preserve the procedural glyph texture, readable controls, bilateral gaze, and clearly visible camera state.
- Don't replace the human portrait silhouette, add unrelated illustration styles, or bypass the browser's camera permission.
