# Memory

Decisions and traps that the code does not explain. Add an entry when a choice or a surprise would cost the
next person time. Keep entries short. Correct or remove entries that are no longer true.

## Decisions

- **Web app, not desktop.** Tripo does the heavy work, and the API key must stay on a server.
- **Tripo API, not the Tripo Blender MCP.** The MCP (version 0.1.2, alpha) has no rigging, animation or cost
  tools, and needs Blender to be open.
- **AdonisJS with Inertia, in one app.** It replaced a first version with Express and a separate client.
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
- **Tripo upload tokens** expire after about 1 hour. Upload the image just before you use it.
