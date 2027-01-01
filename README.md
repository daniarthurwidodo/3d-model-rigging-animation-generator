# 3D Model Generator

A web app that turns an image, a prompt or both into a 3D game character with a skeleton and animations. Each
step is a visible node, and you see the cost before you pay. It uses the [Tripo API](https://developers.tripo3d.ai/).

> **Mock mode.** The canvas and the cost review work. Generation is simulated, so no model is made and nothing
> is charged. See [the docs](docs/README.md) for the status of each feature.

## Start

Needs Node.js 24 or later and npm. Developed with Node.js 26.

```sh
npm install
cp .env.example .env
node ace generate:key
npm run dev
```

Open <http://localhost:3333>.

`TRIPO_API_KEY` in `.env` is optional. With a key, the cost review shows your real Tripo balance. Without a key,
it shows a mock balance.

## Use

1. **3D model:** choose an image, describe a change if you want one, and generate the shape. If the shape is
   good, add the texture.
2. **Rigging:** choose a model or upload one, and add a skeleton.
3. **Animation:** choose a rigged model and up to 5 animations.

If a step fails, select Retry. Finished steps are kept and are not charged again. To try this in mock mode, open
<http://localhost:3333/?fail=rig>.

Drag between ports to connect nodes. Select a link and press Delete to remove it.

## Develop

| Task | Command |
|---|---|
| Unit tests | `node ace test unit` |
| Backend types | `npm run typecheck` |
| Frontend types | `npx tsc --noEmit -p inertia` |
| Lint | `npm run lint` |
| Build | `npm run build` |

## More

- [docs/](docs/README.md): a PRD for each feature
- [BACKLOG.md](BACKLOG.md): what is next
- [MEMORY.md](MEMORY.md): decisions and known traps
- [AGENTS.md](AGENTS.md): rules for coding agents
