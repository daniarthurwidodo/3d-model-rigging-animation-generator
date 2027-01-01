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

**Fewer rejected shapes (proposal).** Tripo charges for each task, not for each word, so a shorter prompt saves
nothing. Two features reduce the number of bad shapes:

- **Prompt template.** The app builds the prompt from layers. The user writes only the look, and sees and can
  change the full prompt.

  | Layer | Who sets it | Draft text |
  |---|---|---|
  | Game style | Fixed | stylized, chunky shapes, strong outline, few small details |
  | Theme | The user picks one, or none | See below |
  | Role | The user picks one, or none | Tank: heavy armor, broad shoulders |
  | Look | The user | an old warrior with a broken horn |
  | Technical | Fixed | full body, T-pose, empty hands, plain background |

  Draft themes, until the world of the game is decided:

  | Theme | Draft text |
  |---|---|
  | Volcanic | cracked black stone, glowing yellow cracks, ash |
  | Jungle spirit | carved wood, moss, leaves, bone mask, green and cream |
  | Clockwork | brass plates, visible gears, dark leather, gold and brown |

  Rules for a theme: two or three main colors, clear from far away, no robes, wings or tails, and no names of other
  games or characters. Do not use red or blue as a main color, because these are the team colors.
- **Picture approval.** When the prompt makes or edits a picture, the user approves the picture before the shape
  starts.

| Start, H3.1 | Picture | Shape | Use picture approval? |
|---|---|---|---|
| Image only | None | $0.20 | No. The user already has the picture. |
| Image and prompt | $0.05, already part of the flow | $0.20 | **Yes.** It adds no cost, and a bad picture saves $0.20. |
| Prompt only | $0.05 | $0.20 from the picture, or $0.10 from text | Optional. It costs $0.25 instead of $0.10, but gives more control. |

**User flow.**

1. Choose an image, write a prompt, or both. Select Generate shape and confirm the cost.
2. Watch the progress. The page can be closed during the run.
3. Check the shape in the Shape result node. Generate it again if it is not good.
4. Select Add texture and confirm the cost.
5. See the finished model in the Model result node.

**Out of scope.** Search in past prompts (RAG), because there are no past results yet. Multiview images, quad meshes, low-poly models and accounts for several users.

## Technical solution

Proposal.

- **Tripo calls** (base URL `https://openapi.tripo3d.ai/v3`):

  | Case | Calls |
  |---|---|
  | Image | `POST /files`, `POST /generation/image-to-model` |
  | Image and prompt | `POST /files`, `POST /generation/image-to-image`, `POST /generation/image-to-model` |
  | Prompt only | `POST /generation/text-to-model` |

  Image-to-model has no prompt field. For this reason, the prompt first edits the image.
- **Prompt template:** a pure function in `inertia/lib/`, with a version number. It needs no AI. The result must
  stay within 1,024 characters. The themes are a list in code, without an editor. An image without a prompt is not changed.
- **Picture approval:** a new stage before the shape, with its own cost review, in the same way as shape and
  texture. For a prompt alone, `POST /generation/text-to-image` with `seedream_v5` costs $0.05.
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
  - `jobs`: stage, status, settings, confirmed cost, actual cost, source job, result path, full
    prompt, prompt template version, seed, and if the user accepted the result.
  - The last four show which prompts work. Search in past prompts can use them later.
  - `job_steps`: job, node type, Tripo task ID, status, cost.
- **Files:** the server downloads the result when the task succeeds. Tripo deletes it after about 7 days.
- **Failure:** save the Tripo task ID immediately, so a server restart can continue the job. Do not repeat
  a create request automatically after a timeout, because that can charge the user twice.
- **Retry:** the user starts it and confirms the cost again. It continues from the failed step. Reading the
  status or a file can use `readWithRetry`.

**Limits.** JPEG or PNG, 20 MB. Prompt up to 1,024 characters. The face limit stays at 100,000, because
rigging rejects more. Tripo recommends 20,000 faces or more.

**Faces for the game.** The game runs on Android phones (Galaxy A13) with 10 heroes and minions on the screen. The
default of 50,000 faces is probably too high. Start with 5,000 to 10,000 for each hero and measure it on the
phone. This range is an estimate. Ways to get there:

| Way | Price |
|---|---|
| A lower `face_limit` in the shape request | No extra price listed |
| Blender, on this server | Free |
| Tripo Smart Low-poly, H3.1 only | $0.10 |
| Tripo Retopology v1.0 | $0.10 |

**Open questions.**

- The sample image is an SVG, which Tripo does not accept. Replace it with a PNG?
- How many faces can a hero have on the Galaxy A13 at 60 frames per second?
- Does a low `face_limit` give a good shape, or must the faces be reduced after the texture?
- What is the world of the game? It decides the style text and the themes.

## Acceptance criteria

- [x] The shape and the texture are separate runs, each with its own cost review.
- [x] Add texture is available only after the shape is finished.
- [x] Generating the shape again clears the old texture. Rigs and animations stay, because they
  belong to a model in the list.
- [x] Shape and texture together cost the same as Tripo's price for both at once.
- [ ] The prompt template joins the style, theme, role, look and technical text in this order, and the user can change the full prompt.
- [ ] A prompt with an image shows the edited picture, and the shape starts only after approval.
- [ ] A rejected picture costs only the picture.
- [ ] Each job saves its full prompt, template version, seed and if the user accepted the result.
- [ ] The shape has no texture, and the texture step keeps the same shape.
- [ ] Each of the three input cases makes a model.
- [ ] No Tripo task starts without a confirmed cost.
- [ ] The job continues after the browser closes and after the server restarts.
- [ ] The model file is saved on this server.
- [ ] The actual cost from Tripo is saved and shown.
- [ ] A failed task shows the reason, and the user can run it again.
- [ ] The API key never reaches the browser.
- [ ] Tests use a fake Tripo client.
