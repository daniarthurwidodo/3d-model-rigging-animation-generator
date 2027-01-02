# Memory

Decisions and traps that the code does not explain. Add an entry when a choice or a surprise would cost the
next person time. Keep entries short. Correct or remove entries that are no longer true.

## Decisions

- **Web app, not desktop.** Tripo does the heavy work, and the API key must stay on a server.
- **Tripo API, not the Tripo Blender MCP.** The MCP (version 0.1.2, alpha) has no rigging, animation or cost
  tools, and needs Blender to be open.
- **AdonisJS with Inertia, in one app.** It replaced a first version with Express and a separate client.
- **The backend is a modular monolith.** It is one app with borders between modules, so real generation or a second
  3D service can be added without changes to the other modules. Rules shared with the browser stay in `inertia/lib/`.
- **API responses have an envelope, requests do not.** File uploads are multipart and cannot use a JSON envelope.
- **The frontend folder stays `inertia/`.** It was renamed to `client/` and changed back at the developer's
  request.
- **Three tabs with separate runs and costs.** The user checks the model before paying for the rig, and the rig
  before paying for animations.
- **Shape first, then texture.** Tripo has no free 3D preview. Separate runs cost the same in total ($0.20 and
  $0.10 on H3.1), and a bad shape costs $0.10 less.
- **Tabs do not depend on each other.** Rigging and Animation use a model from a list, at the developer's request.
- **Retry is manual for paid steps.** Only requests that read data are repeated automatically, because a repeated
  create request can charge twice.
- **A prompt with an image edits the image first.** Tripo's H series image-to-model has no prompt field.
- **The game uses Godot 4.8, on Android first.** Export GLB, not FBX. Use Tripo rig model v3.0. The test phone is a
  Galaxy A13, so the number of faces matters.
- **Heroes share animations in Godot.** Its importer can retarget humanoid skeletons. Pay Tripo only for special
  moves. Blender is not needed for this.
- **No RAG for prompts.** Tripo charges for each task, not for each word, and there are no past results to search.
  Use a prompt template and picture approval. Save prompts and ratings, so that search stays possible.
- **The look is minimal:** Ant Design, Remix Icon, Barlow and Asap Regular, neutral colors, light and dark mode.

## Traps

- **Package versions:** upgrade these together: `@adonisjs/inertia` 5, `@inertiajs/react` 3, `@adonisjs/vite` 6,
  Vite 8 and `@vitejs/plugin-react` 6. TypeScript stays on 5.9, because AdonisJS 7 does not support version 7.
- **AdonisJS 7 upgrade guide:** `tsconfig.inertia.json` and `@tuyau/core` were not needed here. Page names in
  `inertia.render` are type-checked, but page props are not.
- **React Flow 13:** change handlers receive a changeset (`changes.applyTo(nodes)`), `colorMode` is now
  `forceColorMode`, and `fitView` padding is in pixels.
- **Empty strings:** the AdonisJS body parser changes `""` to `null`. The prompt validator allows `null` for this
  reason.
- **Shared code:** files in `inertia/lib/` that the server imports need relative imports with `.js`. The `~/`
  alias works only in the browser code.
- **Failed test import:** when a test file cannot be imported, `node ace test` can print the error and not exit.
  Stop it and fix the import.
- **Tripo docs disagree about WebP:** the upload page lists only JPEG and PNG, so the app accepts only those.
- **Tripo animates only a task ID**, not a file. A character that was rigged in another tool must be rigged again.
- **Picture first is not always cheaper.** With a prompt alone on H3.1, a shape from text costs $0.10, but a picture
  and its shape cost $0.25.
- **fal.ai has Tripo's shape models, but not its texture, rig or animation steps.** It can predict costs. See
  `docs/fal-vs-tripo.md`.
- **The 404 page shows in development too.** Server errors show the debug page in development and a page in
  production. Set in `app/exceptions/handler.ts`.
- **The Preview tab is not a stage tab.** It has no stages, so `getTabActions` throws for it and the toolbar hides
  the run buttons.
- **Tripo Studio MCP and the API use different credits.** The MCP (`https://msapi.tripo3d.ai/mcp`, OAuth) spends
  Studio credits. This app's API key spends API credits. The MCP cannot read the balance or the real charge.
- **The free Tripo plan can rig.** Tested on 2027-01-01 through the MCP: HD v2.5 shape, 2K texture and rig
  (`biped`, spec `vrm`, 55 bones named `J_Bip_*`). Export is limited to HD v2.5 and 15 models each month.
- **Tripo's MCP GLB uses Meshopt and quantization.** Godot 4.8 cannot import it. Decompress it with
  `@gltf-transform` (`dequantize` and remove `EXT_meshopt_compression`). three.js opens it without changes.
- **Tripo characters face +X.** The free Quaternius clips face +X too, so retarget first and turn the model for
  display only.
- **A single front view gives a wrong back.** The texture of the back was dark and did not match the drawing.
- **Free shared animations:** Quaternius Universal Animation Library, Standard, CC0. In Godot, give both skeletons
  a `BoneMap` with `SkeletonProfileHumanoid`. The importer renames `Jog_Fwd_Loop` to `Jog_Fwd` and sets looping.
- **three.js retargeting** (`SkeletonUtils.retargetClip`) needs `localOffsets` when the two rigs rest in different
  ways, and it needs the sanitized bone names (no dots).
- **Tripo upload tokens** expire after about 1 hour. Upload the image just before you use it.
