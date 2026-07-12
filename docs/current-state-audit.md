# Current state audit

Audit date: 2026-07-12
Repository: `tech-animations-conf`
Branch: `codex/tech-animations-mvp`

## Baseline verification

The existing project was installed from `pnpm-lock.yaml` and verified before refactoring.

- `pnpm -r typecheck`: passed.
- Web production build: passed.
- Remotion bundle: passed.
- `GET /api/health`: returned `{ "status": "ok" }`.
- The existing web editor loaded at `http://localhost:5173`.
- A fresh Cache-Aside MP4 render completed through the existing API and created `cache-aside-1783811268661.mp4`.

Windows initially left broken optional-package links in the pre-existing `node_modules`. Only the generated root `node_modules` directory was removed and restored from the lockfile; no source files were affected.

## Current project structure

```text
apps/
  api/        Express server, request validation, Remotion bundling, MP4 output
  renderer/   One Remotion composition and its Cache-Aside implementation
  web/        Vite/React editor with a separate static CSS preview
packages/
  shared/     Cache-Aside props type and defaults
```

The repository is a pnpm workspace. TypeScript strict mode is enabled independently in each package.

## Current rendering flow

1. The web form edits `CacheAsideAnimationProps`.
2. The form posts a template-specific flat request to `POST /api/render`.
3. The API validates the request with Zod.
4. The API bundles `apps/renderer/src/index.ts` and caches the bundle URL in memory.
5. The API selects the hardcoded `CacheAside` composition.
6. Remotion renders a synchronous H.264 MP4 into `apps/api/renders`.
7. Express serves the file from `/renders/*`.

The Remotion composition is not used for the web preview. The web application maintains a separate static HTML/CSS approximation.

## Reusable parts

- pnpm workspace and strict TypeScript foundations;
- React/Vite editor shell;
- Express server and local static output serving;
- cached Remotion bundle promise;
- working `renderMedia` integration;
- configurable labels and step-number toggle;
- 1920x1080, 30 fps Remotion composition;
- basic Zod request validation.

## Hardcoded parts

- one template and composition ID in the UI, API, and renderer;
- one request schema shaped specifically for Cache-Aside;
- fixed 300-frame duration;
- step labels, timing, active nodes, and arrow frames inside the component;
- frame numbers duplicated as business meaning;
- node and arrow implementations local to the Cache-Aside file;
- static web preview maintained separately from rendered output;
- MP4-only rendering and flat timestamp filenames;
- no central template registry or public template metadata endpoint.

## Technical and visual issues

- The composition subtitle calls Cache-Aside a “Read-through flow”, which is technically incorrect.
- The cache miss is a badge without a directional Cache-to-Application response connection.
- Connections use 9 px strokes and a large common arrowhead.
- Connection semantics are mostly represented only by color and labels.
- There is no travelling pulse, connection variant system, path geometry abstraction, or fan-out support.
- The final diagram does not clearly preserve all seven directional semantic actions.
- The web preview can diverge from the rendered composition.

## Missing capabilities

- shared semantic visualization and step model;
- stable per-step capture frames;
- automatic/manual semantic slide selection;
- direct PNG still rendering, manifest creation, and ZIP export;
- design tokens and reusable nodes/connections;
- straight, curved, orthogonal, loopback, fan-out, dashed, bidirectional, and muted connection variants;
- reusable flow, grid, split walkthrough, and comparison layouts;
- code panel and synchronized line highlighting;
- template registry and `GET /api/templates`;
- Remotion Player preview;
- multiple templates;
- unit and render integration tests;
- visual-system and implementation documentation.

## Planned changes

1. Add shared template, semantic step, validation, frame, and slide-selection models.
2. Add a renderer-wide token system, reusable node/connection primitives, and layout families.
3. Refactor Cache-Aside onto those shared primitives and correct its technical labels and directions.
4. Replace the separate static preview with Remotion Player using the registered composition and props.
5. Generalize the API around a central registry and one discriminated render request.
6. Preserve direct MP4 rendering and add direct PNG still renders, manifest generation, and ZIP packaging.
7. Add caching overview, infrastructure comparison, Tower of Hanoi, and graph overview compositions after Cache-Aside video and slides are stable.
8. Add unit tests, a Cache-Aside render smoke test, visual inspection, and documentation.

## Compatibility constraint

The existing Cache-Aside defaults and end-to-end MP4 capability will remain available. The API request shape may be modernized to the documented unified form; the web UI will be updated with it in the same change so the product flow stays functional.
