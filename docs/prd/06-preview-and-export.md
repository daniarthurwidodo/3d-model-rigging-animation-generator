# 06. 3D preview and export

Status: In progress. The preview works with sample files. Real results and the GLB download are not built.

## PRD description

**Problem.** The result nodes show only text, and the user cannot get a file.

**Goal.** The user inspects each result in 3D and downloads it for a game engine.

**User flow.**

1. Open the Preview tab. Rotate and zoom the model.
2. Show the skeleton, or play an animation.
3. Download a GLB file.

**Out of scope.** FBX export, because Godot recommends glTF. Editing the model, and sending it to Blender.

## Technical solution

Proposal.

- Use `three`, `@react-three/fiber` and `@react-three/drei`. Load them only when a result exists, because
  they are large.
- The server sends the saved files. The browser does not use Tripo URLs, because they expire.
- Today the preview loads two sample files from `public/models/`: a rigged character that Tripo made, and the
  bones and two clips (`Jog_Fwd_Loop`, `Sprint_Loop`) of the free Quaternius Universal Animation Library (CC0).
- The browser retargets the clips onto the rig. `inertia/lib/animation_retarget.ts` maps the bone names. Each bone
  also gets the turn between the two rest rotations, because three.js copies world rotations directly. Without
  it the body leans 45 degrees.
- three.js removes dots from node names when it loads a file, so `DEF-spine.001` becomes `DEF-spine001`.
- The viewer fills the Preview tab, with the clip picker and the skeleton switch beside it. The result nodes show
  only text. It loads on demand, because three.js is large.
- GLB needs no format conversion, so the download is free.

## Acceptance criteria

- [x] The user can rotate and zoom each result. Tested in a browser with the sample character.
- [x] The skeleton can be shown and hidden.
- [x] Each animation can be played and stopped. Tested with Jog and Run on the sample character.
- [ ] A GLB download opens in Godot 4.8 with its texture, skeleton and animations.
- [x] The preview has loading and error states. A broken file shows a message.
