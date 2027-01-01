# 04. Rigging

Status: Mock only

## PRD description

**Problem.** A model without a skeleton cannot move in a game.

**Goal.** The user adds a skeleton to a generated or uploaded model, and does not pay when the model cannot be rigged.

**User flow.**

1. Open the Rigging tab. Choose a model from the list, or upload a GLB, FBX, OBJ or STL file.
2. Confirm the cost of $0.25.
3. The free rig check runs first. If it passes, the rig starts.
4. See the skeleton in the Rig result node.

**Out of scope.** Editing bones or weights.

## Technical solution

Proposal. It uses the jobs from PRD 03.

- `POST /animations/rig-check` is free. It returns `riggable` and `rig_type`.
- If `riggable` is false, stop and do not call the rig endpoint.
- Both endpoints accept a task ID or an upload token. Use the task ID for a model less than 7 days old, and
  upload the saved file for the others.
- Limits for an upload: 150 MB and 100,000 faces. The browser checks the type and the size. The server must
  check them again.
- `POST /animations/rig` receives the model, `rig_type`, rig model and `out_format`.
- The saved job stores the rig type and rig model, because they decide which animations are available.

**Open questions.**

- Which rig model? `v1.0-20240301` is for bipeds and has more than 90 animations. `v3.0-20260909` is the
  one Tripo recommends for humanoids, with 11 animations.
- Which skeleton naming (`spec`) does the game need: `tripo`, `mixamo`, `unity` or `unreal`?

## Acceptance criteria

- [ ] The rig check runs before the paid rig.
- [ ] If the check fails, nothing is charged and the user sees why.
- [ ] The rigged model is saved on this server.
- [ ] The Rig result node shows the skeleton.
- [x] The user can choose a model or upload one, without using the 3D model tab.
- [x] A wrong file type, an empty file or a file over 150 MB is rejected with a message.
- [x] The tab cannot run without a chosen model.
- [ ] An uploaded model with more than 100,000 faces is rejected before the paid rig.
