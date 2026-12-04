# Data Model: Step-by-step connection diagrams

All types live in `app/lib/diagrams/model.ts`. The data module `connect-flow.ts` holds structure only; every visible
word comes from the translation files ([contracts/i18n-keys.md](contracts/i18n-keys.md)).

## Entities

### Diagram

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | `connect`; the component's `diagram` prop selects it |
| `size` | `[width, height]` | scene size in SVG units; the picture adds the step list below |
| `parts` | `Part[]` | at least two |
| `connections` | `Connection[]` | |
| `steps` | `Step[]` | every distinct step once |
| `flows` | `Flow[]` | in display order; the first is shown on load |

### Part

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | `phone`, `nostr`, `iroh`, `desktop` |
| `role` | `device` or `relay` | a device gets the accent outline |
| `at` | `[x, y]` | top-left corner; positions are set by hand (research R2) |

Text keys: `parts.<id>.title` and `parts.<id>.sub`. Size is one constant for all parts (190 by 62).

### Connection

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | `announce`, `hear`, `direct`, `toRelay`, `fromRelay` |
| `from`, `to` | part ids | the drawn direction; the marker runs this way and back when a step is two-way |
| `kind` | `presence`, `relay`, `direct` | `presence`: thin dashed; `relay`: solid; `direct`: thick, accent colour |
| `lane` | number | vertical offset of the attachment point on a device, so lines leaving one side do not overlap |
| `label` | boolean | whether a text `connections.<id>` is drawn on it |

### Step

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | `announce`, `hear`, `connectDirect`, `connectRelay`, `moveDirect`, `blockedDirect`, `proveDirect`, `stayRelay` |
| `uses` | connection ids | highlighted and travelled by the marker, in order; empty for a failed step |
| `both` | boolean | the marker also travels back (data goes both ways) |
| `failed` | connection ids | shown with the failure marker; used only with an empty `uses` |

Text key: `steps.<id>`. A step is defined once and may appear in several flows.

### Flow

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | `same`, `networks`, `blocked` |
| `steps` | step ids | ordered; each flow has four or five |

Text key: `flows.<id>`.

| Flow | Steps |
| --- | --- |
| `same` | announce, hear, connectDirect, proveDirect |
| `networks` | announce, hear, connectRelay, moveDirect, proveDirect |
| `blocked` | announce, hear, connectRelay, blockedDirect, stayRelay |

## Validation rules (FR-013)

`validateDiagram` returns a list of problems; an empty list is valid. Each problem is one line naming the rule and the
id, so a test or a build log shows the cause:

1. ids are unique within parts, connections, steps and flows;
2. a connection's `from` and `to` name existing parts;
3. a step's `uses` and `failed` name existing connections;
4. a step has `uses` or `failed`, never both, and not neither;
5. a flow's `steps` name existing steps and are not empty;
6. every step is used by at least one flow and every connection by at least one step;
7. positions are finite numbers inside `size`.

Translation completeness (every key, both locales) is a separate test, not part of the data validation, because it
needs the JSON files.

## Derived values (not stored)

- **Connection path**: from the right or left side of `from` to the opposite side of `to`, with the lane offset,
  horizontal-vertical-horizontal with rounded corners (`geometry.ts`).
- **Badge**: the step numbers that use a connection in the shown flow, joined by a middle dot ("4·5"), drawn near the
  start of a bent connection and a quarter along a straight one (at the start it would crowd the other badges at that
  device); one number is a circle, several a pill.
- **Label position**: on the vertical run of the connection, or above a straight one.
- **Failure marker**: at the middle of the failed connection.

## Scene state of a connection in a flow at step *i*

| State | Meaning | Look |
| --- | --- | --- |
| `dim` | not used by the flow | faint |
| `later` | used by a step after *i* | half strength |
| `lit` | used by a step before *i* | accent colour |
| `cur` | used by step *i* | accent colour, thicker, marker travels |
| `fail` | listed in `failed` of a step at or before *i* | destructive colour, dashed, cross |

The picture uses the same states with *i* set to the last step, so every used connection is lit and numbered.

## Player state (`player.ts`, pure)

| Field | Notes |
| --- | --- |
| `flow` | id of the shown flow |
| `step` | index into the flow, 0 based |
| `playing` | false when reduced motion is on at load |
| `elapsed` | milliseconds since the step began, clamped at zero |

Constants: `SEGMENT_MS = 1400` per connection travelled, `DWELL_MS = 1400` after the last segment. A step lasts
`segments * SEGMENT_MS + DWELL_MS`, where `segments` is `uses` (twice when `both`).

Transitions: `selectFlow` (step 0), `selectStep`, `next` and `previous` (clamped, not wrapping), `play`, `pause`, and
`tick(dt)` which advances when `elapsed` reaches the step's duration and, after the last step, wraps to step 0 while
playing. `frameAt(flow, step, elapsed)` returns `{ segment, reverse, progress }` for the marker, or `null` when the
step has no travelling marker or the dwell has begun.
