# VMesh restructure: plan and first break point (2026-12-07)

Goal: the corner mesh and the rim strips share vertices by index (spec 1.9.1), so no corner bug can
come from two pieces computing the same point twice. Behind `window.BEVEL_VMESH`; the old path stays
default until the harness passes.

## What the app has today (md-edit.js, bevelSel)

- One VMesh *cell* per (edge, face, vertex): `cell()` -> `stripCorner()`. That is the point where a
  beveled edge meets a face at a vertex, shared between the strip and the corner patch by position.
- Strips build their own end columns (`ends[vi]`, `stripEnd`) from two cells plus a profile formula.
- The corner patch collects `facePts` + `stripEnd` columns, walks a ring, and fans it from a centre.
- There is no per-corner grid: no `j` (ring) direction at all. That is the structural gap.

## First break point (measured)

The corner has no interior structure, so at a vertex where only two of three edges are beveled the two
strips end on the same column and the "patch" is a zero-area sliver. Skipping it is correct and gets
topology clean (0 open, 0 non-manifold, euler 2 at seg 1/2/4/8) but leaves the profile to the strips
alone, and the strips have no ring to lean on, so the seg > 1 surface still steps past the neighbouring
face. Two profile formulas were tried and both failed (see test/bevel-profile.md). The ring direction
is what fixes it, not another formula.

## Structure to build (spec 1.9.2 / 1.9.4)

For each touched vertex, a grid `V[i][j][k]`:
- `i` in [0, n): one BoundVert per (beveled edge, side) at the vertex;
- `k` in [0, seg]: along the profile of boundvert i, from its start to the next boundvert's start;
- `j` in [0, seg/2]: rings, outside in.

Canonical sharing (`mesh_vert_canon`, bmesh_bevel.cc:4410): `(i, 0, seg)` IS `((i+1) % n, 0, 0)`, and
the mirror cells are the same vertices. Build order:

1. `V[i][0][k]` from the profile (superellipse, r = 2 at profile 0.5, sampled by even chord length,
   `find_even_superellipse_chords` :7787).
2. Control mesh at seg 2 from the half-arc point plus the fullness centre (1.9.2), then refine to the
   requested seg (`cubic_subdiv` :4664 / `interp_vmesh` :4592). Odd seg: a centre n-gon instead of
   closing on `(i, ns2, ns2)`.
3. Corner faces from rings: for each i and j in [0, ns2), quad(V[i][j][k], V[i][j][k+1],
   V[i][j+1][k+1], V[i][j+1][k]) for k in [0, ns2 + odd).
4. The rim strip of edge e reads `V[i][0][k]` at one end and `V[j][0][k]` at the other: the same
   vertices, by index. No position matching anywhere.
5. Weld case (exactly two beveled edges at the vertex, spec 1.9.3): the two profiles' planes are moved
   to meet (`move_weld_profile_planes` :2428) and the arcs merged point by point. This is the
   single-face case, so it goes first.

## Order of work and gates

1. Grid + canonical indices + profile sampling. Gate: cube all-12 seg 2 = 108 tris, 0 open, euler 2,
   volume 0.8538.
2. Rings for the 3-edge corner. Gate: cube all-12 seg 1/2/4/8, numbers and a render each.
3. Weld case. Gate: single-face cube seg 1/2/4/8, numbers and a render each - the case in front of us.
4. Cylinder rim. Gate: the parked rim table at seg 1/2/4/8.
5. Only then flip `window.BEVEL_VMESH` on.

Nothing above is shipped; 2ffbf45 is what is live.
