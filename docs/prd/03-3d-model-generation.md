# 03. 3D model generation

Status: Mock only. The shape-first flow and its prices are built. The Tripo calls are not.

## PRD description

**Problem.** The 3D model tab runs a simulation. It does not make a model.

**Goal.** The user gets a real textured model from an image, an image with a prompt, or a prompt alone.

**Shape first.** Tripo has no free preview of a 3D model. The app therefore makes the shape first, without
texture. The user adds the texture only when the shape is good. The total price does not change, but a bad
shape costs less.

| From an image, H3.1 | Shape | Texture | Total |
|---|---|---|---|
| Shape first | $0.20 | $0.10 | $0.30 |
| Both at once | | | $0.30 |
| A rejected shape | $0.20 | | $0.20 instead of $0.30 |

**User flow.**

1. Choose an image, write a prompt, or both. Select Generate shape and confirm the cost.
2. Watch the progress. The page can be closed during the run.
3. Check the shape in the Shape result node. Generate it again if it is not good.
4. Select Add texture and confirm the cost.
5. See the finished model in the Model result node.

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
- **Shape:** send `texture: false` and `pbr: false` to the generation endpoint. Both default to true.
- **Texture:** `POST /models/texture` with the task ID of the shape and `texture_quality: standard`.
  - Send the image again in `texture_prompt.image`. Tripo strongly recommends this. If the prompt edited the
    image, send the edited image. If there is no image, send the prompt in `texture_prompt.text`.
  - Upload the image again if needed, because an upload token expires after about 1 hour.
  - The shape task must be less than 7 days old. After that, upload the saved shape file instead.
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
- **Retry:** the user starts it and confirms the cost again. It continues from the failed step. Reading the
  status or a file can use `readWithRetry`.

**Limits.** JPEG or PNG, 20 MB. Prompt up to 1,024 characters. The face limit stays at 100,000, because
rigging rejects more. Tripo recommends 20,000 faces or more.

**Open questions.**

- Upgrade to AdonisJS 7 first? See `BACKLOG.md`.
- The sample image is an SVG, which Tripo does not accept. Replace it with a PNG?

## Acceptance criteria

- [x] The shape and the texture are separate runs, each with its own cost review.
- [x] Add texture is available only after the shape is finished.
- [x] Generating the shape again clears the old texture. Rigs and animations stay, because they
  belong to a model in the list.
- [x] Shape and texture together cost the same as Tripo's price for both at once.
- [ ] The shape has no texture, and the texture step keeps the same shape.
- [ ] Each of the three input cases makes a model.
- [ ] No Tripo task starts without a confirmed cost.
- [ ] The job continues after the browser closes and after the server restarts.
- [ ] The model file is saved on this server.
- [ ] The actual cost from Tripo is saved and shown.
- [ ] A failed task shows the reason, and the user can run it again.
- [ ] The API key never reaches the browser.
- [ ] Tests use a fake Tripo client.
