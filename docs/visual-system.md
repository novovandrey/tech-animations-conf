# Visual system

## Design tokens

All rendered templates use `apps/renderer/src/visual/tokens.ts`.

- near-black canvas and dark raised panels;
- subtle blue-grey borders;
- high-contrast primary text and muted secondary text;
- restrained blue, purple, green, amber, red, and miss accents;
- 64 px main titles, 42 px section titles, 27 px regular node labels, and 20–22 px captions/code;
- 4 px connections, 11 px arrowheads, 11 px travelling dots, and compact step badges;
- shared spacing, node sizes, radii, and animation timing.

Active glow is limited to the active node. The canvas has no full-screen decorative gradient, and completed connections are muted so the current operation remains clear.

## Nodes

`DiagramNode` supports:

- client;
- application;
- service;
- server and server group;
- cache;
- database;
- queue or stream;
- API gateway;
- load balancer;
- proxy;
- graph node;
- generic labelled component.

Each node accepts label, subtitle, icon role, accent, badge, compact/regular sizing, and idle/active/success/error/disabled states. Glyphs are original text/SVG-like primitives and do not depend on an external copyrighted icon set.

## Connections

`Connection` renders a static SVG path and deterministic Remotion-frame progress. The pulse position is calculated from the same path geometry, avoiding wall-clock SVG animations during server rendering.

Path variants:

- straight;
- curved;
- orthogonal;
- loopback;
- fan-out.

Direction variants:

- forward;
- reverse;
- bidirectional;
- no arrowhead.

Line variants:

- solid;
- dashed;
- muted;
- active.

Semantic operations affect presentation only: request, response, read, write, cache miss, acknowledgement, fan-out, traversal, and retry. Optional labels, step numbers, travelling dots, and custom token colours are supported.

## Layout families

- **Flow:** free-positioned nodes and reusable connections for Cache-Aside and related request flows.
- **Grid overview:** calculates rows from item count and column count; cards share computed tracks and clip their own mini-diagram content.
- **Split walkthrough:** currently implements visualization above and code below with an adjustable ratio.
- **Comparison sections:** equal-width sections with title, descriptor, source/central/destination diagram, badges, and explanation.

## Code panel

`CodePanel` provides line numbers, a monospace face, lightweight server-safe token colouring, dimmed inactive lines, a restrained active-line/range background, an execution marker, language/caption labels, and calculated vertical offset when the active line is outside the visible range. It does not use Monaco or another browser-only editor.

## Semantic step model

Each template builds an ordered list of `VisualizationStep` values containing:

- stable ID and human-readable title/description;
- duration in frames;
- active and optionally visible element IDs;
- optional code highlight range;
- slide-capture eligibility;
- transition-only flag;
- optional visual-state key used for duplicate removal.

The frontend lists these same steps, the composition derives its current state from them, and the API derives capture frames from them. Template-specific frame lists do not exist in the slide exporter.

## Slide capture rules

1. Optionally capture the stable final intro frame as the title slide.
2. In automatic mode, select meaningful non-transition steps with `captureAsSlide !== false`.
3. In manual mode, validate requested IDs and preserve template order.
4. Capture `stepStart + duration - 1`, never the middle of a transition.
5. Remove consecutive steps with the same `visualStateKey`.
6. Optionally capture the composition’s final held frame as summary.

Video, Player preview, and direct PNG rendering use the same composition, input props, timing, and visual components.
