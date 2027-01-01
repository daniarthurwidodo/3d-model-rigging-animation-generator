# fal.ai and Tripo compared

Read on 2027-01-01 from the public documents of both services. No paid task was run, so this page compares prices
and features, not the quality of the models.

## Answer

| Question | Tripo | fal.ai |
|---|---|---|
| Can it predict the cost? | No endpoint found. This app has the prices as constants. | **Yes.** A free endpoint prices the exact request. |
| Can it show a preview before you pay? | No | No |
| Does it return a picture after a paid run? | Yes | Yes, for most 3D models |

**Recommendation:** use Tripo for the shape, the texture and the rig. The game uses Godot, which can share
animations between heroes, so most heroes need no paid animations. Consider fal's Hyper3D only for heroes that need
many animations of their own.

## Cost prediction

fal has `POST https://api.fal.ai/v1/models/pricing/estimate`. Send the model and its input, and it returns the
price.

- The estimate is free, but it needs an API key.
- It is not a fixed price. The final cost can differ a little.
- Some models do not support it and return `not_supported`. Without a key, this project could not check which 3D
  models support it.
- By default it uses public prices. Add `expand=account_pricing` for the prices of your account.

Both services can return the account balance. On fal, the key needs the `billing:usage:read` permission.

## Preview

Neither service shows a 3D model before you pay. The cheapest check is the same on both: make the shape without
texture first. With Tripo H3.1 from an image, this costs $0.20 on both services.

## Features

| Step | Tripo | fal.ai |
|---|---|---|
| Shape | H3.1, H3.5 | The same Tripo models, and others such as Meshy, Hunyuan and Seed3D |
| Texture on a finished shape | Yes, from the task ID | No Tripo endpoint. Use Seed3D, Meshy or Hi3D. |
| Free rig check | Yes | Not found |
| Rig | Yes | No Tripo endpoint. Use Meshy or Hyper3D. |
| Animations in one request | 5 | 10 (Meshy or Hyper3D) |
| Animation library | More than 90 (rig v1.0) or 11 (rig v3.0) | Meshy: about 700 for humanoids. Hyper3D: not counted. |
| Skeleton naming | `tripo`, `mixamo`, `unity`, `unreal` | Meshy: includes `mixamo`, `unity_humanoid` and `ue5_mannequin` |
| Animate a rig from another tool | No | Not found. Meshy and Hyper3D rig the model again. |
| Result files | Deleted after about 7 days | Kept for at least 7 days by default. You can change this. |
| Who can open a result file | Not checked | **Anyone with the link**, unless you restrict access |

## Prices

Image input, no image edit.

| Step | Tripo | fal.ai |
|---|---|---|
| Shape, Tripo H3.1 | $0.20 | $0.20 |
| Shape, Tripo H3.5 | $0.30 | $0.30 |
| Shape and texture together, H3.1 | $0.30 | $0.30 |
| Texture on a finished shape | $0.10 | Seed3D about $0.29 (4K), Meshy 7 $0.30 |
| Rig | $0.25 | Meshy $0.20, Hyper3D $0.20 |
| Animation | $0.10 each | Meshy $0.12 each, Hyper3D no extra price listed |

**One character, with a check after each step.** This is how the app works now. On fal, this example uses Tripo
H3.1, Seed3D and Hyper3D. Hyper3D rigs and animates in one request, so a separate rig check costs one more request.

| Animations | Tripo | fal.ai |
|---|---|---|
| 1 | $0.65 | about $0.89 |
| 5 | $1.05 | about $0.89 |
| 10 | $1.55 | about $0.89 |

**Tripo for the model, Hyper3D for the rig and animations.** The model costs $0.30.

| Animations | With a separate rig check | Rig and animations together |
|---|---|---|
| 1 to 10 | $0.70 | $0.50 |

## What a change to fal needs

- New code for the API, the key and the balance. fal uses `Authorization: Key`.
- A different provider for the texture and the rig, each with its own inputs.
- New animation names. Each library has its own.
- A rule for file access, because result links are public by default.
- A check that the model faces the right way. Hyper3D needs +Y up and +Z forward.

Keep the calls to each service in its own backend module. Then a second service does not change the other code.

## Not known yet

- The quality of the rigs and animations. Only a paid test can show this.
- Whether fal can estimate the 3D models named here.
- Whether the Hyper3D price stays $0.20 with 10 animations. The model page lists one price for each request.
- Whether fal charges for a model that cannot be rigged. Its documents say that a request with invalid input can
  still be charged.

## Sources

- fal: [estimate API](https://fal.ai/docs/platform-apis/v1/models/pricing/estimate.md),
  [billing](https://fal.ai/docs/documentation/model-apis/billing.md),
  [account balance](https://fal.ai/docs/platform-apis/v1/account/billing.md),
  [FAQ](https://fal.ai/docs/documentation/model-apis/faq)
- fal models: [Tripo H3.1](https://fal.ai/models/tripo3d/h3.1/image-to-3d/llms.txt),
  [Tripo H3.5](https://fal.ai/models/tripo3d/h3.5/image-to-3d/llms.txt),
  [Seed3D texture](https://fal.ai/models/bytedance/seed3d/v3/texture/llms.txt),
  [Meshy 7 retexture](https://fal.ai/models/meshy/v7/retexture/llms.txt),
  [Meshy rigging](https://fal.ai/models/meshy/rigging/multi-animation/llms.txt),
  [Hyper3D rigging](https://fal.ai/models/hyper3d/rigging/llms.txt)
- Tripo: [prices](https://developers.tripo3d.ai/en/pricing.md),
  [texture](https://developers.tripo3d.ai/en/docs/models-texture.md),
  [rig](https://developers.tripo3d.ai/en/docs/animations-rig.md)
