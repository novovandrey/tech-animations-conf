# Universal editor architecture

## VisualizationDocument

`VisualizationDocument` is the versioned, serializable source of truth shared by the browser editor, Remotion Player, MP4 renderer, and PNG slide renderer. Version 1 stores a fixed 1920×1080 canvas, a scene graph, connections, ordered semantic steps, export settings, and intro/final timing. Browser zoom and pan are view state only; saved element coordinates always remain in design-space units.

Templates are document factories. `TemplateDefinition.createDefaultDocument(props)` creates editable defaults; after that point rendering reads the document and does not consult Cache-Aside layout or step constants. Legacy template compositions remain registered for backward-compatible template-ID render requests. Cache-Aside and complete-document requests use the universal renderer.

## Scene graph

Every element has a stable ID, supported technical-diagram type, bounding box, optional rotation, z-index, locked/hidden flags, and extensible props. Base coordinates are edited directly. Playback clones the scene state and applies timeline effects to that clone, so `element.move` never overwrites base layout.

The initial Cache-Aside graph contains Client, Application, Cache, and Database elements. Other existing templates expose document factories through a compatibility adapter; their specialized legacy compositions remain available while their initial editable document is intentionally a minimal overview scene.

## Connection routing

Connections reference source and target element IDs and ports. `auto` chooses facing ports from relative element centres. Endpoints are then calculated from current element boundaries on every render, so moving or resizing a node keeps the path attached.

The practical router supports straight, cubic curved, orthogonal, and manual routes. Manual control points are stored in design-space coordinates and remain unchanged when either endpoint moves. The editor draws a wide transparent hit path, small proportional arrowheads, draggable manual points, labels away from endpoints, and warnings when a path's segments overlap an unrelated element. Obstacle rerouting is deliberately manual in this milestone.

## Timeline and effects

Steps are ordered data with stable IDs, title, description, duration, optional dependencies, effects, and slide-capture intent. Duration and capture frames are derived from the current array order—there are no template-specific start-frame constants.

Supported effects are connection activation/travel/reveal, element state, visibility, movement and text, code highlighting, and step messages. Several effects in one step run simultaneously. The editor intentionally offers semantic effect forms rather than a visual keyframe track.

## Validation

Schema validation checks persisted shape and primitive constraints. Semantic validation additionally checks duplicate IDs, connection endpoints, dependency existence and ordering, effect references, code line ranges, finite movement coordinates, and positive durations. Invalid documents remain editable, but the production render action is disabled and the API independently rejects them.

## Editor/render parity

`DocumentAnimation` consumes only a `VisualizationDocument`. The Player supplies `{document}` to that component; the backend selects the `UniversalDocument` Remotion composition with the same input. MP4 and still frames therefore resolve the same scene elements, connection paths, ordered steps, effects, and timing as preview. Editor chrome is a separate DOM layer and is never part of the Remotion composition.

## Persistence and migration

Save stores JSON in the browser under `techviz.visualization-document`. Export downloads readable JSON; import parses it through `migrateDocument` and the current Zod schema. Unversioned prototype documents receive version 1 and default timing. Unknown future versions fail explicitly. Future migrations should be added as sequential pure transforms before current-schema parsing.

## History

Document mutations snapshot the preceding document into bounded undo history. Movement, resizing, manual-point drags, properties, additions/removals, duplication, and timeline reordering are covered. Zoom, pan, selection, Player frames, and playback do not enter history.

## Deliberate MVP limits

- Routing warns about unrelated-node intersections but does not perform global obstacle avoidance.
- Manual routes use polyline control points; curved manual Bézier handles and a visual keyframe editor are out of scope.
- Existing non-Cache-Aside specialized templates retain legacy rendering for template-ID requests and use a minimal universal overview document when opened in the editor. Migrating each specialized visual into atomic scene elements is follow-up work.
- Local persistence is single-browser and has no collaboration, authentication, database, or cloud sync.
