# AGENTS.md

Rules for coding agents in this repository.

## Read first

| File | Use it for |
|---|---|
| `docs/prd/` | What a feature must do. Read its PRD before you change the feature. |
| `BACKLOG.md` | What to do next, and open decisions |
| `MEMORY.md` | Past decisions and known traps. Read it before you change packages or configuration. |
| `README.md` | Setup and use |

If the code and a document disagree, tell the developer. Do not silently follow one of them.

## Never

- Never start a real Tripo task, or anything else that spends credits, without the developer's approval.
- Never call the real Tripo API from a test.
- Never send `TRIPO_API_KEY` to the browser, a log or a commit.
- Never trust a price from the browser. The server calculates it.
- Never commit or push unless the developer asks. Ask for the commit message and use it exactly.

## Workflow

1. Read the PRD. If the request has more than one reasonable meaning, ask.
2. For larger work, show a short plan with a check for each step, and wait for approval.
3. Build it with TDD.
4. Run all checks.
5. Update the documents:
   - PRD: check the criteria that you tested. Change the text if the behavior changed.
   - `BACKLOG.md`: move finished work, and add problems that you found but did not fix.
   - `MEMORY.md`: add lasting decisions and surprises only.
6. Report what you did, what you tested and what you did not test.

## Test-driven development

Use TDD for every change to behavior: rules, prices, validation, services and API clients.

1. **Red.** Write one small test for the next behavior. Run it. Make sure that it fails because the behavior is
   missing, not because of a typo.
2. **Green.** Write the least code that makes it pass.
3. **Refactor.** Clean up with all tests green. Do not add behavior.
4. Repeat.

- For a bug, first write a test that reproduces it.
- Test results through public functions, not internal details.
- Put logic in `inertia/lib/` or a service in `app/modules/`, where tests need no browser.
- Pass a fake `fetch` to API clients, as in `tests/unit/pricing.spec.ts`.
- Do not skip, weaken or delete a failing test to get a green run.
- There is no component test setup. Check markup and styles in a browser.

## Checks

All must pass before you finish. They do not depend on each other, so you can run them at the same time.

```sh
node ace test unit              # one file: --files="pricing"
npm run typecheck               # backend and tests
npx tsc --noEmit -p inertia     # frontend, not covered by the command above
npm run lint
npm run build
```

On a fresh clone, run the tests or the build once before the type checks. They generate `.adonisjs/`, which is not
in Git.

For UI changes, also run `npm run dev` and check <http://localhost:3333> in light and dark mode.

## Stack

AdonisJS 7, Inertia 3, React 19, Vite 8, TypeScript, zustand, TanStack Query, React Flow 13, Ant Design 6, Remix
Icon, plain CSS, Japa.

- Inertia picks the pages. Do not add `react-router`.
- Do not add Tailwind.
- Ask before you add a dependency.
- React Flow 13 and Ant Design 6 changed their APIs. Read the types in `node_modules`, not your memory.

## Structure

```
app/modules/          backend modules, one flat folder each
  estimates/          cost review: controller, validator, estimate and prices
  tripo/              all calls to Tripo, with retry. It uses no other module.
  health/             health check
app/middleware/       shared by all modules
app/exceptions/       shared by all modules
inertia/pages/        page layout only
inertia/components/   markup: ui/ is shared, pipeline/, cost/ and preview/ are features.
                        `workspace.tsx` picks the canvas or the Preview tab
inertia/hooks/        state and logic for components
inertia/stores/       canvas state
inertia/api/          requests to this server
inertia/lib/          pure rules, types and the theme
tests/unit/           tests and fixtures
```

- Components call hooks. Hooks call the store, `api/` and `lib/`. Controllers call services.
- In a module: `*_controller.ts` is HTTP only, `*_validator.ts` checks the request shape, `*_service.ts` holds the
  rules, `routes.ts` defines the routes and `index.ts` exports what other modules can use.
- A module imports another module only from `#modules/<name>/index`. ESLint checks static imports, not `import()`.
- Every `/api/` response uses the envelope in `inertia/lib/envelope.ts`. A controller returns `{ data }`. To fail,
  throw an `Exception` with a status. The exception handler makes `{ error: { code, message, details } }`.
  Request bodies have no envelope.
- To add a module, create its folder and import its `routes.ts` in `start/routes.ts`.
- The server and the tests import `pipeline.ts`, `node_states.ts`, `estimate.ts`, `envelope.ts` and
  `animation_retarget.ts` from `inertia/lib/`. Keep these files free of React, browser APIs and the `~/` alias.

**To add a node:** add it to `NODE_KIND` and `NODE_SPECS` in `pipeline.ts`, `NODE_SETTINGS`, `KIND_ICONS`, and the
default nodes and links in `mock_pipeline.ts`. If it costs money, add a rule in `pricing_service.ts`. TypeScript
reports most missing entries, but **not a missing price**.

## Code

- Use function components. Components hold markup, and hooks hold state and logic.
- Name constants. Do not write strings or numbers inside logic.
- Use guard clauses. Nest at most two levels. Keep functions under 40 lines and 3 parameters.
- Handle every failure. Show the user a clear message. On the server, log with the AdonisJS logger.
- Do not use `any`, `var`, `console.*` or an empty `catch`.
- Store money as whole US cents.
- Comment only to explain a reason that the code cannot show.
- Make the smallest change that works. Do not add code for later.

## Design

- Keep it minimal: neutral colors, few borders, no decoration.
- Use Ant Design for controls and Remix Icon for icons. Change their look in `inertia/lib/theme.ts`.
- Use the color variables in `inertia/css/app.css`. Each has a light and a dark value.
- Headings use Barlow and other text uses Asap. Both are bundled for offline use, in Regular (400) only. Do not
  use bold or a font CDN.
- Give each input a label. Do not show a status by color alone.

## Tripo

- Docs: <https://developers.tripo3d.ai/llms.txt>. Add `.md` to a page URL to read it as text.
- Check prices against <https://developers.tripo3d.ai/en/pricing.md> before you change `pricing_service.ts`.
- Limits: 100,000 faces for rigging, 5 animations for each request, 1,024 prompt characters, 20 MB JPEG or PNG.
- Tripo deletes results after about 7 days. Save them on this server.
