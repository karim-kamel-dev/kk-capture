# panels-detach status — where the panel decoupling stands

Branch `panels-detach`, off `866956d`. Head at the time of writing: `d88c6c2`.
Local only: nothing pushed, nothing merged, nothing deployed. `main` is still `9bee949`.

## Rules this branch works under (from Karim)

- "مفيش رفع دلوقتي. الفرع يفضل محلي لحد ما كل المشاكل تخلص، وبعدها نرفع. متعملش push ولا merge ولا نشر."
- "قواعد زي ما هي: مفيش رفع، مفيش merge، مفيش نشر، مفيش بانل اتشال، ومفيش لمس للـquick wins."
- `ready-room.html` stays untouched. Only `ready-room-v2.html` changes.

## What the work is

The old page had one large inline script where every control handler read and wrote the panel's DOM
directly (`$('id').value` inside the handler, then pushed the value into the 3D scene). That made a
control impossible to drive from anywhere except its own input element, and impossible to test
without a real tap.

The branch turns each panel into: a small state object, one painter that writes the panel's DOM from
that state, and handlers that take a value and update state. Every action is reachable as a function,
not only as a click. Nothing was removed from the page: all nine `.panel` divs are still there.

## Panels — all nine decoupled

| panel | state | commit |
|---|---|---|
| shell action registry (40 tags, panel toggles, view switches, transform ops, add/save/open/screenshot) | `ACT` / `kkAct` | `e8685f7` `6e6d1ba` `cd192c0` `ac5b2e8` `9204d8e` |
| fedit + quality | `FE`, `Q` | `f3d50a8` |
| faces | `FXS` | `b59beef` |
| lights | `LS` | `351a2f4` |
| video | `VP` | `2d24c71` |
| timeline / keyframes | `KF` + `kf*` flags | `3b6c3e7` |
| bottom (add path, catalog) | `CAT`, `BOTS` | `b63d0e0` |
| top (room dimensions) | `ROOM` | `23ef343` |
| character panel, 6 slices | `CHS`, `POSE`, `FT`, `HS`, `BT` | see below |

Character panel slices:

1. `f31ada9` clips and transforms read state, `chPaint` is the only painter
2. `b8099fd` add/import read state, status goes through `chInfo`
3. `6af4236` pose mode reads `POSE`, `posePaint` is the only painter
4. `b530ecb` face transform and colour read `FT` (`ftPaint` writes the ten sliders, `fsv`, `ftc`)
5. `5097d78` hair and outfit read `HS` (`hPaint`; wig install and colour take state, not inputs)
6. `af77feb` body tone reads `BT`; `faceBuild` writes the detected face tone into state instead of the input

A panel is "done" when no handler function in it reads its own DOM. What is left in the file is the
wiring lines that hand the event's own value to the function (`$('fe').oninput=()=>ftEdge(+$('fe').value)`),
which is the shape we want.

## Real defects found and fixed on the way

- `16064bd` — the character height slider threw on every move: its label element is `chyv` in the HTML
  but the code looked up `cyhv`. One-character typo, fixed on its own, nothing else touched in the panel.
- Inside `b530ecb` — the button path and the function path could disagree on the on-screen slider value,
  because the function path never repainted the inputs. `ftPaint` is now called from `facePlace`, `ftEdge`
  and `ftColor`, so state is the single source and the panel always shows it. Same class of fix for the
  hair controls in `5097d78` and the body tone in `af77feb`.

## How it was tested

Every slice was checked button-against-function on the real page served from this working tree, in
headless Chrome at phone viewport: do the same action once by clicking or moving the real control, once
by calling the function, then compare the resulting model state (and, where it exists, the object's
transform) rather than the pixels.

- shell: 40 tags detached, each fires its function
- fedit, quality, faces, lights, video, timeline, bottom, top: same action both ways, identical state
- character panel: clips/transform, add/import, pose, 12 face controls, 5 hair/outfit cases, 4 body-tone
  cases — all identical both ways, run with a real character plus a real wig (`md-w0`) and outfit (`md-o0`)
- smoke pass at `af77feb`: all nine panels present, 68 wired actions fire, zero page errors

The harness scripts are not in the repo; they live beside the working copy and are throwaway.

## Suggested next steps, in order

1. Karim looks at the live page on his phone: all nine panels, every control, before anything else. He
   judges by eye, and this branch changed how every control is wired, so an eye pass is the real gate.
2. Anything he flags gets fixed in its own commit on this branch, same one-commit-per-fix rule.
3. Only then the decision about removing the old panels / the old shell path. Not started, not decided.
4. The quick wins list: untouched, waiting for Karim's word.
5. Push and deploy: only after he says so.

## Open decisions (Karim's, not mine)

- Whether the old panels get removed, and when.
- What goes in the quick wins pass.
- When the branch goes up.

## Quick wins pass (branch `panels-detach`, after `879fe5f`)

| # | item | state |
|---|---|---|
| 1 | cull what is outside the view | done, `879fe5f` — characters/wigs/outfits cull with a x2 bounding sphere, behind the "قص خارج الكادر" toggle in the quality panel. Measured: one off-screen character drops from 5 calls / 13,746 tris to 3 calls / 2 tris. In view from 4 angles, and while playing Walk, it stays at 18 calls / 14,758 tris (no pop-out). |
| 2 | character shadow as a blob | done, `5113903` — characters, wigs and outfits no longer cast into the shadow map; the blob shadow (`addShadow`) carries them. Measured on a full character with wig and outfit: 10 meshes, 0 casting, 1 blob plane. |
| 3 | auto-select the new faces after a bevel | **already the behaviour, no code change needed.** Measured on a cube: single-edge bevel → the selected face has a diagonal normal (-0.71, 0, -0.71), i.e. the new chamfer; full-cube bevel (12 edges) → 26 faces, 20 selected, all 20 diagonal, 0 axis-aligned. Blender does the same thing by tagging the faces it creates so the operator can select them (`bmesh_bevel.cc`, "so the operator can select newly created geometry"). |
| 4 | reset-to-original button | done, `d88c6c2` — every added object (built-in shape, catalog model, character) snapshots its mesh geometries plus position/rotation/scale on add; the edit tab gets a `رجوع للأصل` action that restores all of it, clears the edited flag and re-enters edit mode. Measured: box 120 verts → bevel 109 verts (3 of 5 mesh geometries changed) → revert 120 verts, every position array byte-identical to the snapshot, transform back to 0,0,0 / 0 / 1, and the internal scale back to 1 so the next `كبّر` step is 1.1, not 1.54. Character: moved to 2,0,1 rot 1.1 → revert to spawn -0.6,0,0.4 rot 0. |
| 5 | undo must not merge two nearby edits | done, `9ce7ffa` — `flush()` runs before every gesture; two edits 60ms apart are two steps (baseline merged them into one). |

### Open question for Karim: bevel face selection

Item 3 measures as correct on a cube (single-edge and full-cube bevel), so no code was changed. If he
still has a case where the faces he expects after a bevel are not the ones that end up selected, the
case itself is what is missing: which object (a room shape, a catalog model, a character mesh, an
imported GLB), which edge or edges he bevels, and what he expects to be selected afterwards. With that
I can reproduce it instead of guessing at the rule.

### Temporary measurement hooks

`window.kkR` (renderer), `window.kkCam` (camera), `window.kkPerf` / `window.kkCullState` (the culling
toggle) were added to `ready-room-v2.html` for the draw-call measurements above. They have no UI and
draw nothing, but they are measurement scaffolding and should be removed in a cleanup commit once the
perf work is signed off.
