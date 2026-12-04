# Contract: the diagram data module

File: `app/lib/diagrams/connect-flow.ts`. Types and validation: `app/lib/diagrams/model.ts`. Fields and rules:
[data-model.md](../data-model.md). Both files use `.ts` import extensions and no Vue or Nuxt import, so Node can load
them.

## Exports

```ts
// model.ts
export type Diagram = { id: string; size: [number, number]; parts: Part[]; connections: Connection[]
  steps: Step[]; flows: Flow[] }
export function validateDiagram(diagram: Diagram): string[]   // [] when valid

// connect-flow.ts
export const connectDiagram: Diagram

// registry used by the component and the picture command
export const diagrams: Record<string, Diagram>                // { connect: connectDiagram }
```

## Problem lines

`validateDiagram` returns one line per problem, in this form, so tests can assert on them and a build log is readable:

| Rule | Line |
| --- | --- |
| duplicate id | `duplicate <kind> id "<id>"` |
| connection with an unknown part | `connection "<id>" names unknown part "<part>"` |
| step with an unknown connection | `step "<id>" names unknown connection "<connection>"` |
| step with `uses` and `failed`, or neither | `step "<id>" must have either uses or failed` |
| flow with an unknown or no step | `flow "<id>" names unknown step "<step>"`, `flow "<id>" has no steps` |
| unused step or connection | `step "<id>" is used by no flow`, `connection "<id>" is used by no step` |
| position out of range | `part "<id>" is outside the diagram` |

## Stability

The ids are the contract between the data, the translation keys and the picture file names. Renaming an id renames
keys and files in the same change.
