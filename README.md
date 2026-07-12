# TechViz Studio

TechViz Studio is a reusable technical-visualization MVP for conference talks, internal architecture presentations, programming courses, and algorithm walkthroughs. It generates self-contained presentation assets rather than editing complete slide decks.

Preview, MP4 video, and PNG slide sequences all use the same registered Remotion compositions and semantic step definitions.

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

The web editor provides template-specific fields, a real Remotion Player preview, and output controls. Select **Video** for MP4 or **Slides** for a PNG sequence.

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
- Template editor forms are intentionally template-specific.
- Static overview templates use a single semantic overview step.
- Syntax highlighting is deliberately lightweight.
- There is no authentication, persistence database, queue, cloud storage, collaboration, AI generation, timeline editor, or presentation-file export.
