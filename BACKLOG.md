# Backlog

Work from top to bottom. Each item links to its PRD. Move finished items to Done.

## Next

- [ ] Test the balance with a real `TRIPO_API_KEY`. This is free. ([02](docs/prd/02-cost-review.md))
- [ ] Generate real 3D models: upload, jobs, progress and saved files. ([03](docs/prd/03-3d-model-generation.md))
- [ ] Add a prompt template: style, theme, hero data, pose and background. ([03](docs/prd/03-3d-model-generation.md))
- [ ] Approve the edited picture before the shape starts. ([03](docs/prd/03-3d-model-generation.md))

## Later

- [ ] Show real results in the 3D preview, and add the GLB download. The preview works with sample files.
      ([06](docs/prd/06-preview-and-export.md))
- [ ] Run the real rig check and rig. ([04](docs/prd/04-rigging.md))
- [ ] Run real animations. ([05](docs/prd/05-animation.md))

## Decisions needed

- [ ] Test one rigged hero with a shared animation in Godot, on the Galaxy A13. This costs about $0.55 and needs
      approval. It decides the skeleton naming (`vrm` or `unity`). ([04](docs/prd/04-rigging.md))
- [ ] How many faces can a hero have? The default of 50,000 is probably too high for the phone.
      ([03](docs/prd/03-3d-model-generation.md))
- [ ] What is the world of the game? It decides the art style and the themes of the prompt template.
      ([03](docs/prd/03-3d-model-generation.md))
- [ ] Get more free clips. The Quaternius Standard pack (CC0) has 46. Its Pro version, Library 2 and Mixamo are
      other free or cheap sources. Check each license.

## Small fixes

- [ ] Replace the SVG sample image with a PNG. Tripo does not accept SVG.
- [ ] Let the user remove or rename models in the list.
- [ ] Ask before Reset, when results cost real money.
- [ ] Add a favicon. The browser asks for one and gets HTTP 404.
- [ ] Load large frontend packages only when needed. The home file is about 700 kB before gzip. The 3D preview
      already loads on demand.

## Before the app goes online

- [ ] Add login (`@adonisjs/auth` was removed because nothing used it) and a spending limit for each user.
- [ ] Turn on the content security policy in `config/shield.ts`.

- [ ] The 3D preview shows only the sample character. Read the result files from the server when real generation
      exists.
- [ ] Tripo's GLB from the MCP uses Meshopt compression, and Godot 4.8 cannot import it. Check the GLB from the
      API before the download button is built.

## Ideas

- Four views (front, left, back, right) before the shape, for $0.10.
- Open a result in Blender.
- Show the saved model when the input and settings are the same as before, instead of paying again.
- Search in past prompts. Look at this again after about 100 rated models, and try plain text search before RAG.
- Hyper3D on fal.ai for heroes that need many animations of their own. ([comparison](docs/fal-vs-tripo.md))
- Save several characters as projects.

## Done

- [x] Styled 404 page for unknown pages, in development and production. `/api/` paths keep the JSON envelope.

- [x] Preview tab with a large 3D viewer, a skeleton switch and a clip picker (Jog, Run), with sample files
      ([06](docs/prd/06-preview-and-export.md))
- [x] Test a Tripo character in Godot 4.8 on a computer with the free plan: shape, rig and a free animation.
      The phone test is still open.

- [x] Backend modules `estimates`, `tripo` and `health`, with a lint rule for the borders.
- [x] AdonisJS 7, Inertia 3 and Vite 8. `npm audit` reports 0 issues on 2027-01-01.
- [x] Node canvas with three tabs ([01](docs/prd/01-node-canvas.md))
- [x] Shape first, then texture, in mock mode ([03](docs/prd/03-3d-model-generation.md))
- [x] Choose or upload a model in Rigging and Animation, in mock mode ([01](docs/prd/01-node-canvas.md))
- [x] Retry from the failed step, in mock mode ([01](docs/prd/01-node-canvas.md))
- [x] Cost review with prices from the server ([02](docs/prd/02-cost-review.md))
