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

**Decisions for Godot 4.8.** The game is made in Godot, which can share animations between humanoid skeletons.

- Use rig model `v3.0-20260909`. Tripo recommends it for humanoids. Its short animation list is not a problem,
  because the game gets most animations from a shared library. See [PRD 05](05-animation.md).
- Use `out_format: glb`. Godot recommends glTF.
- Use the `vrm` or `unity` skeleton naming (`spec`). Both have clear English bone names, and Godot finds bones by
  their names. The test below decides which one.

**Test before this PRD is built.** It costs about $0.55 and needs approval.

1. Make one hero with a Tripo rig.
2. Import it in Godot with a `BoneMap` and `SkeletonProfileHumanoid`.
3. Play one shared animation on it, on the Galaxy A13.

**Open questions.**

- `vrm` or `unity` naming?
- Do the feet look correct when the model is not in a T-pose?

## Acceptance criteria

- [ ] The rig check runs before the paid rig.
- [ ] If the check fails, nothing is charged and the user sees why.
- [ ] The rigged model is saved on this server.
- [ ] The Rig result node shows the skeleton.
- [ ] Godot maps the bones of the rigged model without manual work, and a shared animation plays correctly.
- [x] The user can choose a model or upload one, without using the 3D model tab.
- [x] A wrong file type, an empty file or a file over 150 MB is rejected with a message.
- [x] The tab cannot run without a chosen model.
- [ ] An uploaded model with more than 100,000 faces is rejected before the paid rig.
