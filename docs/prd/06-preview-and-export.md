# 06. 3D preview and export

Status: Not started

## PRD description

**Problem.** The result nodes show only text, and the user cannot get a file.

**Goal.** The user inspects each result in 3D and downloads it for a game engine.

**User flow.**

1. Rotate and zoom the model in a result node.
2. Show the skeleton, or play an animation.
3. Download a GLB file.

**Out of scope.** FBX export, because Godot recommends glTF. Editing the model, and sending it to Blender.

## Technical solution

Proposal.

- Use `three`, `@react-three/fiber` and `@react-three/drei`. Load them only when a result exists, because
  they are large.
- The server sends the saved files. The browser does not use Tripo URLs, because they expire.
- GLB needs no format conversion, so the download is free.

## Acceptance criteria

- [ ] The user can rotate and zoom each result.
- [ ] The skeleton can be shown and hidden.
- [ ] Each animation can be played and stopped.
- [ ] A GLB download opens in Godot 4.8 with its texture, skeleton and animations.
- [ ] The preview has loading and error states.
