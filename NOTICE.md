# Credits and notices

Pixel Studio
Copyright 2026 Thomas Diamantis

Licensed under the Apache License, Version 2.0 (see [`LICENSE`](LICENSE)), except where a part below says otherwise.

Pixel Studio is a Herdr layout put together from three other projects, plus Herdr's own shipped mods.
Each borrowed part keeps its original license; the full texts are in [`licenses/`](licenses/).

## Cozy Pixel (herdr-setup)

[raymondddenny/herdr-setup](https://github.com/raymondddenny/herdr-setup), Copyright 2026 Denny Raymond.
Code licensed under the Apache License, Version 2.0 ([`licenses/Apache-2.0.txt`](licenses/Apache-2.0.txt)).

Taken from it:

- `layouts/pixel-studio.json`: modified from Cozy Pixel's layout tree (the changes are listed under "Built from" in `RECIPE.md`).
- `themes/pixel-studio.json`: Cozy Pixel's `themes/pixel.json`, unchanged (only the file name differs).
- `mods/pixel-spaces/`: Cozy Pixel's spaces list, unchanged.

Only Cozy Pixel's code is used. None of its pixel art (licensed separately under CC BY-NC 4.0) is included here.

Cozy Pixel's NOTICE reads, in the parts that apply here:

> herdr-setup (Cozy Pixel)
> Copyright 2026 Denny Raymond
>
> This product includes software from Herdr (https://github.com/herdrdev/herdr-app), licensed under the Apache License, Version 2.0.
> pixel/mods/pixel-spaces/main.js [...] [is a modified version] of Herdr's shipped `spaces` [...] [mod]; each file says what changed at its top.
>
> This product includes the Departure Mono font, Copyright 2022-2024 Helena Zhang, licensed under the SIL Open Font License, Version 1.1 (see pixel/mods/pixel-spaces/fonts/LICENSE-DepartureMono.txt).

## Pixel HQ

[bnhan2710/pixel-hq](https://github.com/bnhan2710/pixel-hq), Copyright (c) 2026 bnhan2710.
MIT License ([`licenses/MIT-pixel-hq.txt`](licenses/MIT-pixel-hq.txt)).

- `mods/studio-office/`: modified from Pixel HQ's `company-agents` mod (1.8.7): the office scene, the pets, the desks and their drawings. The changes are listed under "Built from" in `RECIPE.md`.

`company-agents` is itself a modified copy of the **Pond Agents** mod from
[SimonBystromTableCheck/herdr-mods](https://github.com/SimonBystromTableCheck/herdr-mods/tree/main/pond-agents),
Copyright (c) 2026 Simon Byström, MIT License ([`licenses/MIT-pond-agents.txt`](licenses/MIT-pond-agents.txt)).
Per Pixel HQ's notice, the row layout, the figure sets and their editor, the context bar and the sorting come from it.

Claude, Codex, OpenCode, Antigravity, Hermes and Herdr are names and marks of their respective owners.
The pets are fan-made pixel drawings; neither Pixel HQ nor this project is affiliated with or endorsed by any of them.

## skillshare

[runkids/skillshare](https://github.com/runkids/skillshare), Copyright (c) 2025 runkids.
MIT License ([`licenses/MIT-skillshare.txt`](licenses/MIT-skillshare.txt)).

- `mods/pixel-skillshare/`: modified from skillshare's Herdr panel (0.34.2): slower polling, no self-update, the pixel look. The changes are listed under "Built from" in `RECIPE.md`.

## Herdr

[herdrdev/herdr-app](https://github.com/herdrdev/herdr-app), Apache License, Version 2.0 ([`licenses/Apache-2.0.txt`](licenses/Apache-2.0.txt)).

- `mods/pixel-tabs/`: modified from Herdr's shipped `tabs` mod (0.1.18); `main.js` says what changed at its top.
- `mods/pixel-spaces/` starts from Herdr's shipped `spaces` mod (via Cozy Pixel, see above).
- The layout also uses Herdr's shipped `workspace-chrome`, `pane`, `files`, `changes` and `workspace-status` mods by name; they are not copied here.

## Departure Mono

`mods/pixel-spaces/fonts/DepartureMono-Regular.otf`, Copyright 2022-2024 Helena Zhang,
SIL Open Font License, Version 1.1 ([`mods/pixel-spaces/fonts/LICENSE-DepartureMono.txt`](mods/pixel-spaces/fonts/LICENSE-DepartureMono.txt)).

## Pixel Studio's own parts

`mods/claude-agents/` (and its port of `agents.ts` from [claude-mods](https://github.com/diamondT/claude-mods)), the changes to the borrowed parts, `RECIPE.md`, `layouts/pixel-studio.svg` and `preview.png` are new in this project and licensed under the Apache License, Version 2.0 (see [`LICENSE`](LICENSE)).
