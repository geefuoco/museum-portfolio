# Art contract

What each image of the Museum must be, so its art can be changed by replacing files. [src/render/art.ts](../src/render/art.ts) is the manifest: the only place that names these files, their sizes and where things sit in them. The renderer and the checks both read it, so when this page and the manifest disagree, the manifest is right.

## Every image

- A PNG of exactly the size the manifest gives. No scaling, padding or cropping happens on load.
- **Crisp:** whole pixels on one grid, no soft or half-transparent edges, no stray pixels. Draw at the native size and never resize a finished image. The Museum enlarges its art by whole numbers, so a soft edge shows as a blurred block.
- The balcony is the one approved exception. It is a foreground out of focus, so its edges are soft and the renderer enlarges it slightly to leave room for it to shift as the Avatar walks.

## Files of a Room Layout

Each Room Layout has an entry under `layouts`, keyed by its name. Rooms that use the same Room Layout share its art, so another such Room needs no new files. All paths are in `src/render/`.

| Manifest entry | What it shows                                                            | Background  |
| -------------- | ------------------------------------------------------------------------ | ----------- |
| `image`        | The whole lit Room, with no pedestals and no Avatar                      | Opaque      |
| `floorShade`   | The floor strip of the Room, starting at row 160, with the sunlight gone | Opaque      |
| `balcony`      | The foreground, drawn over the Avatar                                    | Transparent |
| `pieces`       | Furniture and the Founder Statue, for when the Avatar stands behind them | Transparent |

`floorShade` is what shows inside the Avatar's shadow, so it must line up with `image` pixel for pixel.

A Room Layout whose `plaques` layer names the Founder Statue has a `founderStatue` entry:

- `image`: the statue and the shadow it casts, on a transparent layer the size of the Room. It is drawn over the Room and the pedestals, and behind the Avatar.
- `shade`: the same change to `floorShade`, on a transparent layer the size of that strip.

The statue's area for its Plaque and its obstacle are in the Room Layout. The obstacle covers only the floor under the plinth, so the Avatar can walk behind the statue. Move all three together.

An obstacle in the Room Layout with a `piece` property names an entry under `pieces`. Each is a cut-out of the finished Room, on a transparent layer the size of the Room, without the shadow on the floor. It is drawn again over the Avatar while the Avatar's feet are above the obstacle's bottom edge, which is where the piece meets the floor at the front.

The Cornerstone has no image of its own. A small brass lozenge at the foot of the pillar left of the arch, around column 205 and row 148 of `image`, is all that shows. Its area is in the `plaques` layer of the Room Layout, so move the two together.

Each Display of the Room Layout has an entry under `pedestals`, keyed by the Display's name in the Room Layout:

- `image`: the pedestal and the light and shade it adds, on a transparent layer the size of the Room. It is drawn only when the Display holds an Exhibit.
- `shade`: the same change to `floorShade`, on a transparent layer the size of that strip.
- `centre`: the column the Exhibit's painting is centred on.
- `glints`: where the pedestal sparkles, as column, row and a delay that keeps the sparkles from firing together.

Move `centre` and `glints` when new art moves the pedestal. The Display's own area is in the Room Layout, in `data/room-layouts/`.

Each door of the Room Layout has an entry under `barriers`, keyed by the door's name: the rope, stanchions and construction sign that stand in front of it, with their shadow, on a transparent layer the size of the Room. It is drawn, behind the Avatar, only while the door leads to a Room that is Under Construction. An obstacle in the Room Layout with a `door` property goes with it, and is gone while the door is open. Its lower edge must be below the stanchions, so the Avatar always stands in front of them. Every door needs one, even if it leads nowhere yet.

## Avatar sheet

One transparent sheet, under `avatar`. Every frame has the size in `frame`, with no gaps between frames.

- **Rows** are the headings, top to bottom, in the order of `rows`: right, down, left, up.
- **Columns** are the idle frames first, then the walk frames, in the numbers given by `idleFrames` and `walkFrames`. The walk is one full cycle, two steps.
- **Anchor** is the point in each frame that stands on the Avatar's position, between the feet. Keep it still from frame to frame or the Avatar will jitter.
- Every pixel is fully opaque or fully transparent, and one outline colour closes every silhouette. The browser tests check this.

The frame size, the anchor, the length of the walk and how long each idle frame is held come from [src/core/stride.ts](../src/core/stride.ts).

## Exhibit paintings

These are not in the manifest. Each Exhibit names its own `painting` in `data/exhibits.json`, and [src/core/painting.ts](../src/core/painting.ts) holds the format: a row of loop frames, then one more cell with the light the piece casts.

## Not built yet

The sign to the Catalogue has no art yet. It adds its own manifest entry when it is built.

## Swap a file

1. Replace the PNG, keeping its name and size. To use another name or size, change its manifest entry too.
2. Run `npm test`. It fails with the file, what was found and what was expected. `npm run build` and the Museum page of `npm run dev` make the same check.
3. Run `npm run dev` and look at the Museum. The check covers the format and size, not how the art looks.
4. Run `npm run e2e`. Its screenshots fail when the art has changed on purpose. Look at the new image, then refresh them with `npx playwright test --update-snapshots`.

Some of these files are written by the drawing tools: `brain/tools/station.mjs` writes the Room, the pedestals, the barriers, the Founder Statue, the furniture pieces and the paintings, and `brain/tools/walk.mjs` writes the Avatar sheet. Running one overwrites a file replaced by hand.

## Add a Room

`data/rooms.json` lists the Rooms. The first is where the Visitor starts. Each has an `id`, the `layout` it uses and, under `doors`, where its doors lead. A door left out stays closed.

1. For a new Room Layout, export it from Tiled to `data/room-layouts/`, name it in [src/room-layouts.ts](../src/room-layouts.ts) and add its art to the manifest. To reuse a Room Layout, skip this step. A door's rectangle must reach the floor the Avatar can walk on.
2. Add the Room to `data/rooms.json` and join a pair of doors, one entry on each side:

```json
[
  {
    "id": "main-gallery",
    "layout": "main-gallery",
    "doors": { "back-arch": { "room": "annex", "name": "back-arch" } }
  },
  {
    "id": "annex",
    "layout": "main-gallery",
    "doors": { "back-arch": { "room": "main-gallery", "name": "back-arch" } }
  }
]
```

3. Place Exhibits in it through `display` in `data/exhibits.json`. Until it holds one, a Room with Displays is Under Construction: its doors are roped off and the Avatar cannot enter. An Exhibit may not stand in a Room that can only be reached through one Under Construction.
4. Run `npm run build`. It lists every mistake in the Rooms, their doors and their art.
