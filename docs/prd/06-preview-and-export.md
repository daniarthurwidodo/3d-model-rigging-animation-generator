# 06. 3D preview and export

Status: Not started

## PRD description

**Problem.** The result nodes show only text, and the user cannot get a file.

**Goal.** The user inspects each result in 3D and downloads it for a game engine.

**User flow.**

1. Rotate and zoom the model in a result node.
2. Show the skeleton, or play an animation.
3. Download a GLB or FBX file.

**Out of scope.** Editing the model, and sending it to Blender.

## Technical solution

Proposal.

- Use `three`, `@react-three/fiber` and `@react-three/drei`. Load them only when a result exists, because
  they are large.
- The server sends the saved files. The browser does not use Tripo URLs, because they expire.
- FBX:
  - Rig and animation accept `out_format: fbx`, but each task returns one format.
  - Format conversion costs $0.05, or $0.10 with advanced options. It is a paid step, so it needs a cost
    review.

**Open questions.**

- Is GLB enough for the game? It avoids the conversion cost.

## Acceptance criteria

- [ ] The user can rotate and zoom each result.
- [ ] The skeleton can be shown and hidden.
- [ ] Each animation can be played and stopped.
- [ ] A GLB download opens in Blender with its texture, skeleton and animations.
- [ ] An FBX export shows its cost before it starts.
- [ ] The preview has loading and error states.
