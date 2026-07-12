# TechViz Studio

TechViz Studio is a reusable technical-visualization MVP for conference talks, internal architecture presentations, programming courses, and algorithm walkthroughs. It generates self-contained presentation assets rather than editing complete slide decks.

Preview, MP4 video, and PNG slide sequences can all use the same versioned `VisualizationDocument`, including edited geometry, connection routes, and semantic step order.

## Universal scene and timeline editor

Run `pnpm dev` and open `http://localhost:5173`. Choose **Layout**, **Timeline**, or **Preview** from the top bar.

- In Layout mode, click or Ctrl/Cmd-click figures to select them. Drag to move, use the lower-right handle to resize, drag an empty area for marquee selection, and use the canvas toolbar to align or distribute multiple figures. Grid snapping, zoom, locking, z-order, duplication, deletion, undo, and redo are available in the surrounding panels.
- Click a connection to edit ports, routing, direction, operation label, and line style. **Add control point** changes it to a manual route; drag the visible point to correct the path, or reset it to automatic curved routing.
- In Timeline mode, drag step cards to reorder them. Select a step to edit metadata, dependencies, slide capture, and reusable effects. Steps may be added, duplicated, or removed. Preview/play controls start at the selected semantic step.
- **Save** persists the current document to local storage. **Export JSON** downloads the versioned document, and **Import JSON** validates and loads it.
- Choose MP4 or PNG slides in the bottom render bar and select **Render edited document**. Blocking validation errors are shown in the inspector and disable production rendering.

The editor architecture and current limitations are described in [`docs/editor-architecture.md`](docs/editor-architecture.md).

## Supported templates

- **Cache-Aside** — seven-step request, miss, database read, population, and response flow.
- **Caching Strategies Overview** — Read-Through, Write-Through, Cache-Aside, Write-Around, and Write-Back cards.
- **Infrastructure Comparison** — Load Balancer, Reverse Proxy, and API Gateway sections with fan-out.
- **Tower of Hanoi** — configurable 1–5 disc walkthrough with synchronized source-code highlighting.
- **Graph Algorithms** — a data-driven ten-card overview demonstrating the grid layout.

## Output formats

- H.264 MP4 at 1920×1080 and 30 fps.
- A ZIP containing numbered 1920×1080 PNG files and `manifest.json`.

GIF, SVG, WebM, PDF, PPTX, and Google Slides export are not implemented.

## Requirements

- Node.js 18 or later.
- pnpm 9 or later.
- A Chromium-compatible rendering browser available to Remotion.

## Local setup

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:5173`. The Express API uses `http://localhost:3001`.

Individual services and Remotion Studio:

```bash
pnpm --filter web dev
pnpm --filter api dev
pnpm --filter renderer studio
```

## Rendering

The web editor provides a shared scene canvas, universal semantic timeline, real Remotion Player preview, and output controls. Select **MP4** or **PNG slides** in the render bar.

The unified API endpoint is:

```text
POST /api/render
```

Video request:

```json
{
  "templateId": "cache-aside",
  "props": {"title": "Cache-Aside Pattern", "showStepNumbers": true},
  "output": {"type": "video", "width": 1920, "height": 1080, "fps": 30}
}
```

An edited document can be sent instead of `templateId` and `props`:

```json
{
  "document": {"version": 1, "templateId": "cache-aside", "canvas": {}, "elements": [], "connections": [], "steps": [], "export": {}, "timing": {}},
  "output": {"type": "video", "width": 1920, "height": 1080, "fps": 30}
}
```

The abbreviated document above illustrates the envelope only; import/export from the editor produces the complete validated shape.

Automatic slide request:

```json
{
  "templateId": "cache-aside",
  "props": {"title": "Cache-Aside Pattern"},
  "output": {
    "type": "slides",
    "width": 1920,
    "height": 1080,
    "slideMode": "automatic",
    "includeTitleSlide": true,
    "includeSummarySlide": true
  }
}
```

Manual mode uses semantic IDs, not frame numbers:

```json
{
  "templateId": "cache-aside",
  "props": {},
  "output": {
    "type": "slides",
    "width": 1920,
    "height": 1080,
    "slideMode": "manual",
    "selectedStepIds": ["cache-lookup", "cache-miss", "client-response"],
    "includeTitleSlide": false,
    "includeSummarySlide": true
  }
}
```

Manual selections are validated and emitted in template-definition order. Automatic mode captures the final stable frame of every meaningful step, removes consecutive duplicate states, and optionally adds title and summary slides.

Other endpoints:

```text
GET /api/health
GET /api/templates
```

## Output structure

Generated files are unique and stored locally:

```text
apps/api/renders/<template>-<timestamp>-<id>/
  output.mp4

apps/api/renders/<template>-<timestamp>-<id>/
  slides.zip
  slides/
    001-title.png
    002-client-request.png
    manifest.json
```

Previous output is not overwritten. Automatic cleanup is not implemented.

## Development checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm render:smoke
```

The smoke script renders Cache-Aside video and slides, verifies the MP4 and ZIP exist, validates manifest count, and checks every PNG is 1920×1080.

## Project structure

```text
apps/
  api/        Express API, validation, direct MP4/still rendering, ZIP output
  renderer/   Remotion compositions and reusable visual system
  web/        Template gallery, editor, output controls, Remotion Player
packages/
  shared/     Registry, schemas, semantic steps, slide selection, algorithms
docs/
  current-state-audit.md
  visual-system.md
  implementation-report.md
```

## Known limitations

- Rendering is synchronous and local.
- Non-Cache-Aside specialized templates currently use minimal editable overview documents; their legacy specialized compositions remain available through template-ID requests.
- Static overview templates use a single semantic overview step.
- Syntax highlighting is deliberately lightweight.
- There is no authentication, persistence database, queue, cloud storage, collaboration, AI generation, visual keyframe editor, or presentation-file export.
