# Tek

Tek is the look of Tek Simulator: a black instrument panel with white type, a dot-matrix display face, and colour only where it means something. It borrows a feeling from two references, the calm, gridded precision of Palantir's sites and the dot-matrix, monochrome hardware feel of Nothing's, without using their logos, fonts, names or assets.

The simulator teaches diesel technicians to diagnose trucks. The design should read like a good shop tool: serious, exact, quiet until something is wrong.

## Principles

1. **Black field, white ink** (or Cloud Dancer field, black ink in the light theme). Every page sits on `k-0`; diagrams are always dark screens. Structure is drawn with hairlines (`k-4`), never with shadows or gradients.
2. **Colour is a signal.** Red, amber, green and blue each mean one thing (see Signal colours). If a colour does not carry meaning, it is a grey.
3. **One dot, one red.** The round dot is the brand's only curve besides the pill button. Red appears once per view in chrome (the active page number, the live dot, the recommended plan) and otherwise only for faults.
4. **Dots for display, grotesk for reading, mono for data.** Doto is for page titles and big numbers. Inter Tight carries every sentence. IBM Plex Mono labels, codes and live readouts.
5. **Square and precise.** Radius 0 for every surface. A 4px grid, a 16px dot field.
6. **Restrained motion.** Things rise 8px and fade in once. Lamps blink in steps, like real LEDs. Nothing bounces.

## Themes

Tek has two themes with the same structure.

- **Dark** (the original look): black ground, white ink.
- **Light**: built on PANTONE 11-4201 Cloud Dancer (#f0eee9) as the page ground, with warm greys that sit with it, near-black ink, and deeper signal colours so they read on a light ground.

The page follows the viewer's system setting until they press the Light / Dark toggle in the header; the choice is saved in that browser. Diagrams, gauges, the instrument cluster, meter displays and 3D views are **screens**: they stay dark in both themes, like the display on a piece of light-coloured hardware.

| Token | Dark | Light |
| --- | --- | --- |
| `k-0` ground | #000000 | #f0eee9 Cloud Dancer |
| `k-1` panel | #0a0a0a | #f7f6f2 |
| `k-2` box, control | #111111 | #fbfaf7 |
| `k-4` hairline | #1f1f1f | #dcd8cf |
| `k-6` control border | #3a3a3a | #b5b0a5 |
| `k-10` muted text | #999999 | #5a5751 |
| `k-14` ink | #f2f2f2 | #161614 |
| `red` | #ff3b30 | #d92d20 |
| `amber` | #ffb020 | #d98e00 |
| `green` | #3fd47f | #1d9a52 |
| `blue` | #4ea4ff | #1f6fd1 |

## Colour

The tables below give the dark values; the light theme maps each token to its light value (full list in `tokens.json`).

### Neutrals

Pure greys, no warm or cool tint, from `k-0` to `k-15`.

| Token | Value | Use |
| --- | --- | --- |
| `k-0` | #000000 | Page ground, diagram ground |
| `k-1` | #0a0a0a | Panels, alternate sections |
| `k-2` | #111111 | Boxes and controls inside panels |
| `k-3` | #171717 | Hover, selected |
| `k-4` | #1f1f1f | Hairlines |
| `k-6` | #3a3a3a | Control borders |
| `k-8` | #666666 | Index numbers, disabled |
| `k-10` | #999999 | Muted text, labels |
| `k-12` | #cccccc | Secondary text |
| `k-14` | #f2f2f2 | Ink, primary button |
| `k-15` | #ffffff | Headlines, active states |

### Signal colours

Each hue has four steps: base (lines, lamps, fills), `-lt` (text on black), `-dk` (the same line at rest or unpressurised), `-tint` (a row or box background).

| Hue | Base | Means |
| --- | --- | --- |
| Red | #ff3b30 | Fault, danger, red stop lamp, secondary (front) air circuit, the accent dot |
| Amber | #ffb020 | Caution, amber lamp, pending code, spring brake hold-off, CAN-H wire |
| Green | #3fd47f | Normal, pass, primary (rear) air circuit, CAN-L wire, "available" |
| Blue | #4ea4ff | Supply air, measured data, selection on a diagram |
| Violet | #a78bfa | Fifth data series, CAN frame fields only |

Rules:
- Never use a signal colour for decoration, a brand bar, or a section marker.
- On a diagram, line brightness shows state: `-dk` at rest, base when live.
- Text in a signal colour uses its `-lt` step so it passes 4.5:1 on `k-0` and `k-2`.
- Real-world colours stay real: wire insulation colours on the 3D harness and the yellow park brake knob keep their colours, snapped to the nearest signal step.

## Type

| Role | Face | Size | Notes |
| --- | --- | --- | --- |
| Page title, hero | Doto 700 | 30 to 64px | Uppercase, tracking .01em. Never under 28px. |
| Big number | Doto 700 | 28 to 40px | Prices, stroke name, labor minutes |
| Section headline | Inter Tight 300 | 30 to 46px | Sentence case, tracking -.02em |
| Card / lesson title | Inter Tight 300 | 22 to 26px | |
| Body | Inter Tight 400 | 15 to 18px | 1.6 line height, about 65 characters a line |
| Label | IBM Plex Mono 400 | 10 to 12px | Uppercase, tracking .14em, `k-10` |
| Readout | IBM Plex Mono 400 | 12 to 14px | Live values, codes, hex bytes |

All three faces load from Google Fonts in one request:
`family=Doto:wght@500;700;900&family=Inter+Tight:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400;500;600`.

## Layout

- 4px base grid. Panel padding 16px, section padding 96px (64px on phones).
- Cards sit in a hairline grid: a 1px `k-4` gap over a `k-4` background, so the lines are shared and never doubled.
- Sections on the website carry a mono index, `01 · Systems`, above a light headline. Numbering is used only where order is real: page tabs and site sections.
- The simulator's page tabs are a numbered index (01 to 07). The active tab gets a white top rule and a red number.

## The dot

- **Dot field:** `radial-gradient(rgba(255,255,255,.075) 1px, transparent 1.3px)` at a 16px pitch. It sits behind the website hero and every 2D diagram (CAN network, air brakes, multimeter, powertrain, engine cycle, course figures).
- **Status dot:** a 6px circle. White in panel titles, green beside "Available now", red and blinking for a live fault.
- **The mark:** a 5 × 5 dot-matrix T with a red dot at the foot of the stem (`public/favicon.svg`). It is the favicon and sits left of the wordmark.

## Components

- **Buttons.** Website: white pill for the primary action, outline pill for the secondary. Simulator: square controls with a `k-6` border; `button.dark` is the white pill; `button.alert` is red outline, red fill on hover.
- **Segmented controls.** Square group, the selected segment inverted (white fill, black text).
- **Panels.** `k-1` fill, `k-4` border, a mono uppercase title with a 6px white dot.
- **Tags.** No box: a 6px dot and a mono label.
- **Tables.** Mono uppercase headers in `k-10`, `k-4` row rules, selected row on a signal tint.
- **Links.** White, underlined in `k-8`, underline turns white on hover. Links are never blue.

## Diagrams and graphics

Every SVG and canvas diagram draws from `src/design/palette.ts`, which carries the same values as these tokens.

- Ground `k-0` with the dot field; component boxes `k-2` with a `k-6` stroke; labels in mono caps.
- Lines are 2px; pressurised or energised lines use a signal base colour, idle ones the `-dk` step.
- Callouts and leader lines are `k-10` hairlines. Selection is a blue stroke.
- Gauges: white needle and ticks, red and amber zones only where the real gauge has them.
- Screenshots on the website are taken from the live simulator, so they always match.

## Motion

| Token | Value | Use |
| --- | --- | --- |
| `t-fast` | 120ms | Hover, focus, colour |
| `t-med` | 240ms | A panel rises when its page opens |
| `t-slow` | 480ms | Page title and hero rise on load, staggered 60ms |

Easing is `cubic-bezier(.2,0,0,1)`. Lamps and the live dot blink with `steps()`, never a smooth fade. Simulation animations (pistons, air flow, shafts) run at the speed the physics sets. Everything respects `prefers-reduced-motion`.

## 3D models

The 3D engine, harness and driveline keep their own materials and lighting. Only their frames follow Tek: square, `k-4` border, mono labels on a black chip.

## Voice

Plain and exact, like a service manual written by someone patient. Name parts and values the way a technician says them (`118 psi`, `SPN 110 FMI 0`). Sentence case for headlines and buttons, uppercase only for mono labels.

## In the code

- `src/design/tek.css`: tokens and shared primitives, loaded last on every page.
- `src/design/tek-sim.css`: the simulator layer.
- `site/home.css`: the website layer.
- `src/design/palette.ts`: the same palette for TypeScript-drawn diagrams.
- `src/design/theme.ts`: the Light / Dark toggle and saved choice.

Live design system page: https://claude.ai/artifact/1SoSVJJ7Vc57z6s7qg397h
