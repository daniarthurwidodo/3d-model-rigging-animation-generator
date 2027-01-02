# 01. Node canvas and tabs

Status: Done

## PRD description

**Problem.** Tools such as Tripo Studio hide the steps between an image and an animated character.

**Goal.** The user sees each step as a node, in three tabs: 3D model, Rigging and Animation. A fourth tab, Preview, shows results in 3D.

**User flow.**

1. Open the 3D model tab. Choose an image and, if needed, write a prompt.
2. Change the settings in the nodes, or change the links between nodes.
3. Generate. Each node shows its status.
4. Open the Rigging or Animation tab at any time. The newest result is already selected, or choose another model.
5. If a step fails, select Retry. The run continues from that step.

| Tab | Nodes |
|---|---|
| 3D model | Image, Prompt, Edit image, Generate shape, Shape result, Texture, Model result |
| Rigging | 3D model, Rig check, Rig, Rig result |
| Animation | Rigged model, Animate, Animation result |

**Out of scope.** Adding or deleting nodes, and saving the canvas. A page refresh resets it.

## Technical solution

- React Flow draws the canvas. `usePipelineStore` holds the nodes, links, settings and node statuses.
- `inertia/lib/pipeline.ts` holds the rules: `NODE_SPECS` (ports and stage of each node), `STAGE_SPECS`,
  `canConnect` and `planRun`. The server uses the same rules.
- A tab shows nodes. A stage is one paid run. The 3D model tab has two stages: shape and texture. The other
  tabs have one each. The Preview tab has no nodes and no stages, so it has no run buttons and no "done" mark.
- `inertia/lib/node_states.ts` decides which statuses to clear:
  - An edit keeps the finished result of that stage, because the edit does not change it.
  - A new run clears its own stage and the later stages of the same tab, because they used the old result.
- `inertia/lib/model_library.ts` holds the list of models. A finished texture, a finished rig or an upload adds
  a model and selects it. Rigging and Animation read this list, so they do not depend on another tab.
- A failed step has the status `failed`. `getFinishedSteps` returns the steps that a retry keeps. An edit in
  that stage clears them, and the next run starts from the beginning.
- In mock mode, open `/?fail=rig` to make the rig step fail once. Any node type works.
- Each node type exists once, so its type is also its ID.

## Acceptance criteria

- [x] Each tab shows only its own nodes.
- [x] A link with a wrong type, to an occupied port, in a loop or to an unrelated stage is rejected.
- [x] Without a prompt, Edit image is skipped.
- [x] Rigging and Animation can run without an earlier tab, but not without a chosen model.
- [x] A new model or rig is selected in the next tab.
- [x] A retry continues from the failed step and keeps the finished steps.
- [x] A node with a missing link or an invalid setting shows a message, and nothing runs.
- [x] Settings are locked during a run.
- [x] An edit keeps the finished result. A new run clears the later stages of its tab only.
- [x] The canvas works in light and dark mode.
