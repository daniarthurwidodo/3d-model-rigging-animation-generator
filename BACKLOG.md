# Backlog

Work from top to bottom. Each item links to its PRD. Move finished items to Done.

## Next

- [ ] Refactor the backend into modules: `estimates`, `tripo` and `health`, with a lint rule for the borders.
- [ ] Test the balance with a real `TRIPO_API_KEY`. This is free. ([02](docs/prd/02-cost-review.md))
- [ ] Generate real 3D models: upload, jobs, progress and saved files. ([03](docs/prd/03-3d-model-generation.md))

## Later

- [ ] Show models in 3D and download GLB. ([06](docs/prd/06-preview-and-export.md))
- [ ] Run the real rig check and rig. ([04](docs/prd/04-rigging.md))
- [ ] Run real animations. ([05](docs/prd/05-animation.md))
- [ ] Export FBX. ([06](docs/prd/06-preview-and-export.md))

## Decisions needed

- [ ] Rig model: v1.0 (more than 90 animations) or v3.0 (recommended for humanoids, 11 animations)?
- [ ] Skeleton naming for the game engine: `tripo`, `mixamo`, `unity` or `unreal`?
- [ ] File format for the game: is GLB enough?

## Small fixes

- [ ] Replace the SVG sample image with a PNG. Tripo does not accept SVG.
- [ ] Let the user remove or rename models in the list.
- [ ] Ask before Reset, when results cost real money.
- [ ] Add a favicon. The browser asks for one and gets HTTP 404.
- [ ] Load large frontend packages only when needed. The two main files are about 500 kB with gzip.

## Before the app goes online

- [ ] Add login (`@adonisjs/auth` was removed because nothing used it) and a spending limit for each user.
- [ ] Turn on the content security policy in `config/shield.ts`.

## Ideas

- Four views (front, left, back, right) before the shape, for $0.10.
- Open a result in Blender.
- Save several characters as projects.

## Done

- [x] AdonisJS 7, Inertia 3 and Vite 8. `npm audit` reports 0 issues on 2027-01-01.
- [x] Node canvas with three tabs ([01](docs/prd/01-node-canvas.md))
- [x] Shape first, then texture, in mock mode ([03](docs/prd/03-3d-model-generation.md))
- [x] Choose or upload a model in Rigging and Animation, in mock mode ([01](docs/prd/01-node-canvas.md))
- [x] Retry from the failed step, in mock mode ([01](docs/prd/01-node-canvas.md))
- [x] Cost review with prices from the server ([02](docs/prd/02-cost-review.md))
