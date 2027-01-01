# Backlog

Work from top to bottom. Each item links to its PRD. Move finished items to Done.

## Next

- [ ] Decide on the AdonisJS 7 upgrade. `npm audit` reports 8 issues (2 high, 6 moderate) on 2027-01-01. One is
      an open redirect in AdonisJS 6. It is cheaper to upgrade before the backend grows.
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
- [ ] Remove `@adonisjs/auth` if it is still unused. Lucid is unused now, but PRD 03 needs it.
- [ ] Load large frontend packages only when needed. The two main files are about 500 kB with gzip.

## Before the app goes online

- [ ] Add login and a spending limit for each user.
- [ ] Turn on the content security policy in `config/shield.ts`.

## Ideas

- Four views (front, left, back, right) before the shape, for $0.10.
- Open a result in Blender.
- Save several characters as projects.

## Done

- [x] Node canvas with three tabs ([01](docs/prd/01-node-canvas.md))
- [x] Shape first, then texture, in mock mode ([03](docs/prd/03-3d-model-generation.md))
- [x] Choose or upload a model in Rigging and Animation, in mock mode ([01](docs/prd/01-node-canvas.md))
- [x] Retry from the failed step, in mock mode ([01](docs/prd/01-node-canvas.md))
- [x] Cost review with prices from the server ([02](docs/prd/02-cost-review.md))
