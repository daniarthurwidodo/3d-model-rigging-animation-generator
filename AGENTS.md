# AGENTS.md

Instructions for coding agents that work in this repository.

## Product

A web app that makes game-ready 3D characters from an image and an optional prompt. The user sees each
step as a node: image, prompt, edit image, generate 3D, rig check, rig, animate, preview. The user must
confirm the cost before any paid step starts.

Status:

- Done: node canvas, cost estimate, cost dialog.
- Mocked: the run itself. The balance is also mocked when `TRIPO_API_KEY` is empty.
- Not built: Tripo generation, saved jobs, file storage, 3D preview, GLB and FBX download.

## Stack

AdonisJS 6, Inertia, React 19, Vite, TypeScript, zustand, TanStack Query, React Flow 13
(`@xyflow/react`), Ant Design 6, Remix Icon (`@remixicon/react`), plain CSS, Japa for tests.

- Inertia routes pick the pages. Do not add `react-router`.
- Do not add Tailwind.
- React Flow 13 and Ant Design 6 differ from older versions. Read their installed types before you use them.

## Commands

| Task | Command |
|---|---|
| Start the app on port 3333 | `npm run dev` |
| Run unit tests | `node ace test unit` |
| Run one test file | `node ace test unit --files="pricing"` |
| Check backend types | `npm run typecheck` |
| Check frontend types | `npx tsc --noEmit -p inertia` |
| Lint | `npm run lint` |
| Build | `npm run build` |

`npm run typecheck` does not cover the frontend. Run both type checks.

## Structure

```
app/controllers/    HTTP only: validate, call a service, return
app/validators/     VineJS request schemas
app/services/       business rules, and tripo_client.ts for Tripo HTTP calls
start/              routes, env schema
inertia/pages/      page layout only
inertia/components/ markup; ui/ is shared, pipeline/ and cost/ are features
inertia/hooks/      state and logic for components
inertia/stores/     zustand store for the canvas
inertia/api/        requests to this server
inertia/lib/        pure rules and types, no React state
tests/unit/         Japa tests
```

- `inertia/lib/pipeline.ts` and `inertia/lib/estimate.ts` are shared with the server and the tests. Keep
  them free of React, browser APIs and the `~/` alias.
- The frontend folder is named `inertia/`. AdonisJS finds it by that name.

## Test-driven development

Use TDD for every change to behavior: rules, pricing, validation, services and API clients.

1. **Red.** Write one small test for the next behavior. Run it. Make sure that it fails for the expected
   reason, not because of a typo or a missing import.
2. **Green.** Write the least code that makes the test pass.
3. **Refactor.** Clean up while all tests stay green. Do not add behavior in this step.
4. Repeat for the next behavior.

Rules:

- For a bug, first write a test that reproduces it. Then fix it.
- Test behavior through public functions, not internal details.
- Never call the real Tripo API from a test. Pass a fake `fetch`, as `tests/unit/pricing.spec.ts` does.
- Do not weaken, skip or delete a failing test to get a green run.
- Put logic in `inertia/lib/` or `app/services/` so that it can be tested without a browser.
- There is no component test setup. Check markup and styling in a real browser.

## Code rules

- Components hold markup. Hooks hold state and logic. Use function components only.
- Use Ant Design for controls and dialogs, and Remix Icon for icons. Change their look in
  `inertia/lib/theme.ts`, not with CSS overrides.
- Fonts are bundled through Fontsource, so the app works offline: Barlow for headings, Asap for the
  rest. Only Regular (400) is installed. Do not use bold, and do not load fonts from a CDN.
- Keep the design minimal: neutral colors, few borders, no decoration. Support light and dark mode.
- Name constants instead of writing strings or numbers inside logic.
- Use guard clauses. Do not nest deeper than two levels. Keep functions under 40 lines.
- Do not use `any`, `var`, `console.*` or empty `catch` blocks. On the server, use the AdonisJS logger.
- Store money as whole US cents.
- Make the smallest change that works. Do not add abstractions for later.

## Tripo and cost safety

- Call the Tripo API from the server only. Never send `TRIPO_API_KEY` to the browser.
- The server calculates every price. Never trust a price from the browser.
- Do not start a paid task until the user confirms the cost in the app.
- Agents: ask the developer before any real run that spends credits.
- Prices are in `app/services/pricing_service.ts`. Check them against
  <https://developers.tripo3d.ai/en/pricing.md> before you change them.
- Tripo limits: 100,000 faces for rigging, 5 animations per request, 1,024 prompt characters.
- Tripo deletes results after about 7 days. Save them on this server.

## Before you finish

- Tests, both type checks, lint and the build pass.
- UI changes are checked in a browser, in light and dark mode.
- Do not commit or push unless the developer asks. Ask the developer for the commit message.
- Never commit `.env`.
