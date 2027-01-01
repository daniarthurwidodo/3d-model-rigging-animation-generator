# 05. Animation

Status: Mock only

## PRD description

**Problem.** A rigged character needs movements such as walk, run and attack.

**Goal.** The user adds 1 to 5 preset animations to the rigged model in one run.

**Shared animations come first.** Godot can play one animation library on all humanoid heroes. The game needs
idle, run, melee attack, ranged attack, cast and death only once. This tab is for the special moves of one hero.

| Cost for each hero | 1 animation | 5 animations | 10 animations |
|---|---|---|---|
| All animations from Tripo | $0.65 | $1.05 | $1.55 |
| Shared library in Godot | $0.55 | $0.55 | $0.55 |

Shared animations do not fit robes, wings, tails or heroes with four legs. These need their own animations.

**User flow.**

1. Open the Animation tab. Choose a rigged model. The newest one is already selected.
2. Choose the animations. Confirm the cost of $0.10 each.
3. Play each animation in the Animation result node.

**Out of scope.** The shared library, which belongs to the game client. Animations from a text prompt or a video, and editing keyframes.

## Technical solution

Proposal. It uses the jobs from PRD 03.

- `POST /animations/retarget` receives the task ID of the rigged model and up to 5 `animations`. It accepts
  only a task ID, not a file. The list therefore has only models that were rigged in this app.
- The app uses rig model v3.0, so the names have the form `preset:walk`.
- The app offers idle, walk, run, jump, slash, shoot, hurt and fall. Rig model v3.0 has these.
- `animate_in_place` keeps the character in one position. Games usually move the character in code.

**Open questions.**

- Where do the shared animations come from? Each source needs a license that allows use in a game.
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
