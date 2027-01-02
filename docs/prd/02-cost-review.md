# 02. Cost review

Status: Done. The balance is a mock value until `TRIPO_API_KEY` is set. The real balance call has only been
tested against fake responses.

## PRD description

**Problem.** Each Tripo task costs money. The user must not be charged by surprise.

**Goal.** Before each run, the user sees the price of each step, the total and the balance, and confirms.

**User flow.**

1. Select an action, such as Generate shape or Add texture.
2. Read the cost of that stage only.
3. Confirm or cancel.

| Step | Price |
|---|---|
| Edit image (Seedream v5) | $0.05 |
| Generate shape from an image, no texture | H3.1 $0.20, H3.5 $0.30 |
| Generate shape from text, no texture | H3.1 $0.10, H3.5 $0.30 |
| Texture, standard | $0.10 |
| Rig check | Free |
| Rig | $0.25 |
| Animation | $0.10 each |

Source: <https://developers.tripo3d.ai/en/pricing.md>, read on 2027-01-01.

**Out of scope.** Buying credits and spending limits.

## Technical solution

- `POST /api/estimates` receives the stage, links and settings. It returns the price lines, total, balance
  and balance after the run.
- Success is `{ data }`. Failure is `{ error: { code, message, details } }`, and `details` lists the invalid
  fields. See `inertia/lib/envelope.ts`.
- The server calculates the price in `app/modules/estimates/pricing_service.ts`. The browser never sends a price.
- `app/modules/tripo/tripo_client.ts` reads `GET /v3/account/balance`. One Tripo credit is one US cent.
- The dialog gets a new estimate each time it opens, so it does not show an old balance.
- A retry sends `finishedSteps`, and the server prices only the other steps. This is safe for an estimate. For
  real runs, the server must read the finished steps from its own saved job, not from the browser.
- `app/modules/tripo/retry.ts` tries the balance request up to 3 times after a network error, HTTP 429 or a server
  error. Use it only for requests that read data.
- Prices are constants, because this project found no Tripo endpoint that returns them.

## Acceptance criteria

- [x] The default totals are $0.20 for the shape, $0.10 for the texture, $0.25 for the rig and $0.10 for one animation.
- [x] A prompt adds $0.05. Skipped steps are not priced.
- [x] Nothing runs before the user confirms.
- [x] If the balance is too low, Confirm is disabled and the missing amount is shown.
- [x] A retry shows only the cost of the steps that are left.
- [x] A temporary error in the balance request is tried again. A wrong key is not.
- [x] If the estimate fails, the user sees the reason and can try again.
- [x] The server rejects invalid links and settings with HTTP 422.
- [x] An expired session shows a clear message. An unexpected server error does not show internal details.
- [ ] The balance is correct with a real API key.
