# 05. Animation

Status: Mock only

## PRD description

**Problem.** A rigged character needs movements such as walk, run and attack.

**Goal.** The user adds 1 to 5 preset animations to the rigged model in one run.

**User flow.**

1. Open the Animation tab. Choose a rigged model. The newest one is already selected.
2. Choose the animations. Confirm the cost of $0.10 each.
3. Play each animation in the Animation result node.

**Out of scope.** Animations from a text prompt or a video, and editing keyframes.

## Technical solution

Proposal. It uses the jobs from PRD 03.

- `POST /animations/retarget` receives the task ID of the rigged model and up to 5 `animations`. It accepts
  only a task ID, not a file. The list therefore has only models that were rigged in this app.
- The names depend on the rig model: `preset:walk` for v3.0, `preset:biped:walk` for v1.0. Keep this mapping
  on the server.
- The app offers idle, walk, run, jump, slash, shoot, hurt and fall. Both rig models have these.
- `animate_in_place` keeps the character in one position. Games usually move the character in code.

**Open questions.**

- Set `animate_in_place` to true by default?
- Most creature rig types have one animation. Hide the others, or support only bipeds at first?

## Acceptance criteria

- [x] The user can choose at most 5 animations.
- [x] The price is $0.10 for each animation.
- [ ] Each chosen animation is in the result and can be played.
- [ ] The app offers only animations that the rig supports.
- [ ] The result is saved on this server.
- [x] The user can choose any model that was rigged in this app.
- [x] The tab cannot run without a chosen rigged model.
- [ ] A rig older than about 7 days shows that it must be rigged again.
