# 03. 3D model generation

Status: Mock only

## PRD description

**Problem.** The 3D model tab runs a simulation. It does not make a model.

**Goal.** The user gets a real textured model from an image, an image with a prompt, or a prompt alone.

**User flow.**

1. Choose an image, write a prompt, or both. Confirm the cost.
2. Watch the progress. The page can be closed during the run.
3. See the finished model in the Model result node.

**Out of scope.** Multiview images, quad meshes, low-poly models and accounts for several users.

## Technical solution

Proposal.

- **Tripo calls** (base URL `https://openapi.tripo3d.ai/v3`):

  | Case | Calls |
  |---|---|
  | Image | `POST /files`, `POST /generation/image-to-model` |
  | Image and prompt | `POST /files`, `POST /generation/image-to-image`, `POST /generation/image-to-model` |
  | Prompt only | `POST /generation/text-to-model` |

  Image-to-model has no prompt field. For this reason, the prompt first edits the image.
- **Start:** `POST /api/jobs` receives the same data as the estimate and the total that the user confirmed.
  The server calculates the price again and stops if it is higher.
- **Progress:** the server polls `GET /tasks/{id}`. Tripo webhooks need a public HTTPS address, so they do
  not work on localhost. The browser polls this server through TanStack Query.
- **Data:** SQLite through Lucid, with no foreign keys.
  - `jobs`: stage, status, settings, confirmed cost, actual cost, source job, result path.
  - `job_steps`: job, node type, Tripo task ID, status, cost.
- **Files:** the server downloads the result when the task succeeds. Tripo deletes it after about 7 days.
- **Failure:** save the Tripo task ID immediately, so a server restart can continue the job. Do not repeat
  a create request automatically after a timeout, because that can charge the user twice.

**Limits.** JPEG or PNG, 20 MB. Prompt up to 1,024 characters. The face limit stays at 100,000, because
rigging rejects more. Tripo recommends 20,000 faces or more.

**Open questions.**

- Upgrade to AdonisJS 7 first? See `BACKLOG.md`.
- The sample image is an SVG, which Tripo does not accept. Replace it with a PNG?

## Acceptance criteria

- [ ] Each of the three input cases makes a model.
- [ ] No Tripo task starts without a confirmed cost.
- [ ] The job continues after the browser closes and after the server restarts.
- [ ] The model file is saved on this server.
- [ ] The actual cost from Tripo is saved and shown.
- [ ] A failed task shows the reason, and the user can run it again.
- [ ] The API key never reaches the browser.
- [ ] Tests use a fake Tripo client.
