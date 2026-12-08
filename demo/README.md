# Generative UI demo

A streaming app whose assistant changes the app. You ask for something short and funny and the
rows rebuild around it; you ask for something warmer and the whole thing repaints. Claude does not
write the screen and does not answer in the chat panel: it is given tools and calls them, and
Meridian+ changes. Built as interview preparation for a Disney Entertainment and ESPN Product and
Technology software engineering internship.

The catalog in this demo is synthetic. The project is unaffiliated with any company.

## Why this shape

Streaming home screens are usually server driven. The client ships a registry of components and the
server decides which ones appear, in what order, with which data. The client never needs a release
to change the screen. This demo implements that loop with a model in the server's place.

The browse screen and an assistant answer travel the same path. Only the source of the tree
differs: one is a default, the other is derived from the tools Claude called.

## The pipeline

| Step | Where it lives |
| --- | --- |
| Request typed in the chat panel | [components/ChatDock.tsx](components/ChatDock.tsx) |
| Request, the catalogs and five tool schemas sent to Claude | [pipeline/claude.ts](pipeline/claude.ts), [pipeline/skills/](pipeline/skills/) |
| Claude answers by calling tools | [pipeline/tools/tools.ts](pipeline/tools/tools.ts) |
| Each call checked against the schema Claude was handed | [pipeline/tools/applyToolCalls.ts](pipeline/tools/applyToolCalls.ts) |
| The calls become app state, and the state becomes a tree | [pipeline/tools/appState.ts](pipeline/tools/appState.ts) |
| Tree validated for formatting and for content | [pipeline/validate.ts](pipeline/validate.ts) |
| A component chosen per node from the registry | [pipeline/registry.tsx](pipeline/registry.tsx) |
| Each node's binding followed to the real data | [pipeline/resolveDataPath.ts](pipeline/resolveDataPath.ts) |
| A React element tree returned | [pipeline/render.tsx](pipeline/render.tsx) |
| React diffs it and writes only what changed | the Advance playback control on the page |

Validation runs three passes and reports every issue with the node it came from.

1. Shape. The envelope and the recursive node skeleton. A node's component must exist in the
   registry, a layout node may hold children, a data node must name its data exactly once.
2. Props. The node's props through that component's own zod schema.
3. Binding. Every binding resolved against the dataset, then the resolved value through the
   component's data schema. A hero pointed at a playback table fails here.

A tree that fails validation is never rendered.

## The tools

| Tool | What it changes |
| --- | --- |
| `set_theme` | The palette and the accent colour |
| `set_density` | Tile size, the air between rows, how rounded things are |
| `set_rows` | Which rows the home screen has, in order, and what is in them |
| `set_hero` | The billboard at the top, or no billboard |
| `reset_app` | Everything, back to how it started |

The JSON Schema Claude is handed is derived from the zod schema that checks its answer
([pipeline/tools/jsonSchema.ts](pipeline/tools/jsonSchema.ts)), so the two cannot drift. Writing
both by hand is two sources of truth, and the drift only shows up as a rejected call.

The loop runs twice, which is what the Messages API wants anyway: every `tool_use` gets a
`tool_result` back, a rejected one carrying the reason. That is how the assistant gets to say what
it did in its own words, and how it corrects itself without a separate repair path.

A row names its titles with a `dataPath` into the dataset or a `pick` of catalog ids. `pick` is what
lets the assistant build a row that exists nowhere in the data, which is the whole point of
generating the screen rather than serving a fixed one.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3100.

With no API key the route answers from canned trees, and the page labels the source as the offline
mock. To use the real model, copy `.env.local.example` to `.env.local` and set `ANTHROPIC_API_KEY`.
`ANTHROPIC_MODEL` is optional and defaults to `claude-sonnet-5-5`.

## Check it

```bash
npm run verify
```

Ten checks covering tree validation, the three validation passes, path resolution, pick binding,
a sample tree per registry component, every nav screen, the generated skills prompt, the Claude
request body with no network call, and the repair round trip. It prints one line per check and exits non-zero on a
failure. The per-component check fails when a component is added without a sample, so the registry
cannot grow an entry that was never proved to render, and the screen check does the same for the
nav.

```bash
npx tsx scripts/verify-nav.ts
```

Five checks that drive the real side nav in a headless browser: each screen button opens its screen
and marks itself current, Search puts the cursor in the assistant input, and the assistant toggle
closes and reopens the panel. Needs the dev server running; set `SHOT_BASE` for a port other than
3100.

## Things worth looking at

The registry is one table. Each entry holds the component, its props schema, its data schema, and
the line the model reads about when to use it. Adding a component teaches the model about it and
extends the validator in the same edit, because the skills prompt and both validation passes are
generated from that table.

A data node binds one of two ways. A `dataPath` walks the dataset to a value that is already
there. A `pick` names catalog title ids and composes a row that exists nowhere in the data, which
is what lets an answer be specific to the request rather than a reshuffle of the precomputed rails.
Both go through `resolveBinding`, the one door the validator and the renderer share, so what
validates is what renders.

The dataPath catalog in the prompt is generated from the dataset by
[pipeline/describeDataset.ts](pipeline/describeDataset.ts), so the model is told the paths that exist
rather than guessing them, and swapping the dataset needs no prompt edit.

Artwork is resolved by [scripts/fetch-art.ts](scripts/fetch-art.ts), not committed. Every series
loads its key art at runtime from the TVmaze CDN, which is free and keyless, so no studio artwork
is stored in this repo. Live fixtures have no key art of their own, so those three use a freely
licensed Wikimedia Commons sport photograph under `public/art`. [public/art/CREDITS.md](public/art/CREDITS.md) names the source of every image,
and rerunning the script with a title id re-rolls just that card.

The Advance playback control changes the data without calling the model. The same tree
re-renders, React keeps the elements whose props did not change, and the progress bars that
moved flash once.
