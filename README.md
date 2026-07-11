# Tech Animations MVP

Tech Animations MVP generates small, slide-ready technical animation assets for software engineering talks, meetups, architecture reviews, and teaching. It is intentionally focused on proving one end-to-end flow: configure an animation, render it locally, and open the resulting MP4.

## Supported Template

`Cache-Aside Pattern` is the only template in this MVP. The 10-second, 1920x1080 animation shows:

1. Client request to the application.
2. Cache lookup.
3. Cache miss.
4. Database read.
5. Database response.
6. Cache write.
7. Application response to the client.

The labels, title, and step-number display are configurable in the web UI and passed to the Remotion composition as render props.

## Requirements

- Node.js 18 or later
- pnpm 9 or later
- A local Chromium-compatible browser available to Remotion. Remotion downloads or manages its rendering browser when needed.

## Run Locally

Install dependencies from the repository root:

```bash
pnpm install
```

Start the web app and API together:

```bash
pnpm dev
```

Open `http://localhost:5173`. The Express API runs at `http://localhost:3001`.

To run each service separately:

```bash
pnpm --filter web dev
pnpm --filter api dev
```

The optional Remotion Studio is useful for inspecting the composition directly:

```bash
pnpm --filter renderer studio
```

## Rendering

Use the web form to edit the cache-aside labels and select **Render MP4**. The UI posts the configuration to `POST /api/render`. The API bundles the Remotion project, renders the `CacheAside` composition synchronously as H.264 MP4, and returns a link such as:

```text
/renders/cache-aside-1710000000000.mp4
```

Rendered files are stored locally in `apps/api/renders/` and served by Express at `/renders/*`. The first render can take longer because Remotion needs to bundle the composition and prepare its rendering browser.

The API also exposes a health check:

```bash
curl http://localhost:3001/api/health
```

## Project Structure

```text
apps/
  api/        Express API, validation, local MP4 rendering and static files
  renderer/   Remotion composition for the Cache-Aside Pattern
  web/        Vite + React configuration form and static preview
packages/
  shared/     Animation prop type and defaults used by all apps
```

## Verification

```bash
pnpm typecheck
pnpm build
```

## Known Limitations

- Only the Cache-Aside Pattern template is available.
- Rendering is synchronous, so the request remains open while the MP4 is generated.
- The web UI has a static diagram preview rather than a live Remotion player.
- Rendered files are local and are not persisted to cloud storage.
- GIF export, authentication, projects, timelines, narration, and presentation/deck generation are deliberately out of scope.
