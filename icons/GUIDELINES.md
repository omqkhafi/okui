# OKUI icons: drawing rules and source format

The icon set is drawn once per family and derived into five styles by rule. This file is the contract for anyone who draws, changes or renders an icon.

**The set is being redrawn batch by batch.** A redrawn icon is a _sketch_ (section 8): two families, `rounded` and `sharp`, with other roles and keylines. Sections 1 to 4 and 7 describe the icons that are not redrawn yet, drawn as _parts_.

- **Families (2):** `rounded`, `sharp`. A family is a separate drawing of the same icon.
- **Styles (5):** `stroke`, `twotone`, `duotone`, `solid`, `bulk`. A style is never drawn; it is derived from the family drawing.
- **Controls every icon must survive:** size, stroke width, color.

## 1. Geometry

| Rule                 | Value                                                                                                                                                 |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Grid                 | 24 × 24, `viewBox="0 0 24 24"`                                                                                                                        |
| Stroke               | 1.5 by default, centered on the path, never outlined in the source                                                                                    |
| Live area            | bodies sit inside 2.75 – 21.25; nothing, curves included, leaves 1.75 – 22.25                                                                         |
| Caps and joins       | `rounded`: round caps, round joins. `sharp`: square caps, miter joins                                                                                 |
| Corner radius        | each corner is drawn with a base radius × family factor: `rounded` 1.0, `sharp` 0                                                                     |
| Large square or tile | radius 5 (`rounded`), 0 (`sharp`)                                                                                                                     |
| Straight lines       | every coordinate of a straight segment is a multiple of 0.25                                                                                          |
| Keyline sizes (path) | circle 18.5, square 16.5, portrait 14.5 × 18.5, landscape 18.5 × 14.5. The square is smaller than the circle on purpose: equal weight, not equal size |
| Dots                 | a zero-length segment (`h.01`), so the dot's diameter follows the stroke                                                                              |
| Detail               | leave at least one stroke width (1.5) of air between parallel strokes; an icon that needs less is too detailed for the grid                           |

The two families share proportions, sizes and positions. Only corners, caps and joins change. If a shape cannot work with square caps (open curves that must meet, letters), redraw it for `sharp` instead of reusing the round path.

## 2. Source format

One file per icon: `source/icons/<name>.json`.

```jsonc
{
  "name": "home-add",
  "category": "navigation", // id in source/categories.json
  "subcategory": "navigation-layout",
  "tags": { "en": ["home", "add"], "ar": ["الرئيسية", "منزل", "بيت", "إضافة"] },
  "base": "home",
  "modifier": "add", // only on derived icons
  "ai": true, // only on ai-* icons
  "rtl": "mirror", // only on icons that flip in right-to-left layouts
  "status": "review",
  "note": "...", // only on icons waiting for a redraw
  "families": {
    "rounded": [/* parts */],
    "sharp": [/* parts */],
  },
  "override": { "rounded": { "solid": "<path data>" } }, // rare: a style drawn by hand
}
```

A family is a list of **parts**, drawn in order. Almost every icon has one part. A second part is a badge or mark drawn on top of the first.

```jsonc
{
  "layers": [{ "d": "...", "role": "shape", "sec": true, "b1": true, "only": "solid" }],
  "twotone": [{ "d": "..." }, { "d": "...", "sec": true }], // optional: a different split for Twotone
  "lineOnly": true, // optional: the icon has no fillable body
  "cut": [18, 18, 5.5], // optional: circle cut out of this part (cx, cy, r)
}
```

Every `d` is absolute-start path data in grid units. Circles and rectangles are stored as paths. There are no transforms anywhere in the source.

### Layer roles

| Role    | What it is                                                            | Example                                            |
| ------- | --------------------------------------------------------------------- | -------------------------------------------------- |
| `shape` | A closed body. It is the only role that gets filled.                  | the house, the folder, the card                    |
| `in`    | A line that lies on a body. Solid cuts it out of the fill.            | the plus inside the house, the lines on a document |
| `hole`  | A closed area inside a body that stays empty when the body is filled. | the keyhole, the door                              |
| `out`   | A line outside any body. It stays a line in every style.              | the handle of the magnifier, the clock badge hands |
| `cross` | The "off" slash. Solid cuts a wider gap around it.                    | `eye-off`, `camera-off`                            |
| `dot`   | Always filled, in every style.                                        | the notification dot                               |

### Layer flags

| Flag              | Meaning                                                                                                                                                                                                              |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sec`             | Secondary tone: the part of the icon that fades in Twotone (and in Bulk for line-only icons).                                                                                                                        |
| `b1`              | On a `shape`: in Bulk this body is solid, not faded. Use it for the small body that should carry the weight (a head, a wheel, a lid). Do not put `in` or `hole` details on a `b1` shape: they are invisible in Bulk. |
| `only: "solid"`   | The layer exists only in Solid (a hole that would be noise as a line).                                                                                                                                               |
| `only: "nosolid"` | The layer is dropped in Solid.                                                                                                                                                                                       |
| `line`            | The same path, shortened, for when the layer is drawn only as a line. It exists on layers that run under a badge (see `cut`). An empty string means the layer is not drawn as a line at all.                         |

### Part fields

- `twotone`: when the fade should split one outline into two arcs (heart, star, cloud, moon), list the two halves here. Twotone uses this list instead of the layers.
- Every icon with two or more layers has a secondary tone. Mark the inner detail (`in`, `hole`) with `sec`; when there is none, mark the smallest piece. A modifier drawn inside a body is secondary, like any inner detail. Only one-piece primitives (`check`, `minus`, chevrons, plain shapes) stay single-tone.
- `lineOnly`: icons with no body (link, most arrows, currency signs). In Solid and Bulk they are drawn 1.5 × heavier instead of filled.
- `cut`: a circle that keeps air around a badge drawn on top. The radius is given for stroke 1.5. The circle cuts **fills only**. Lines are never cut by it: a layer that would cross the circle carries a `line` path that stops outside it, so the line ends with a real cap instead of a slanted cut.

Rules for `line` (the generator applies them; follow them when you write one by hand):

1. Remove every piece of the path whose centerline is closer than `r + 0.75` to the center of the cut. The cap then ends exactly on the circle.
2. Keep exact sub-curves (a shorter line, arc or bezier), never a polyline.
3. If less than 0.9 of a segment is left next to the cut, end at the joint before it.
4. Drop a leftover piece shorter than 2 units. No detached slivers.

## 3. How the five styles are derived

`w` is the stroke width. Secondary opacity is 0.4. Duotone fill opacity is 0.28. Each tone is **one compound path**, so overlapping pieces of the same tone never darken.

| Style   | Body icons                                                                                                                                                                                                                                  | Line-only icons                                        |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Stroke  | every layer stroked at `w`                                                                                                                                                                                                                  | same                                                   |
| Twotone | `sec` layers at 40 %, the rest at 100 % (or the `twotone` split)                                                                                                                                                                            | same                                                   |
| Duotone | `shape` layers filled at 28 %, then every layer stroked                                                                                                                                                                                     | same as Twotone                                        |
| Solid   | `shape` layers filled and stroked; `in` layers cut out at `w`; `hole` layers cut out; `cross` cut out at `3w`; `out` and `cross` stroked on top                                                                                             | every layer stroked at `1.5w`                          |
| Bulk    | `shape` layers filled at 40 %; `b1` shapes and `hole` layers filled at 100 %; `in`, `out`, `cross` stroked at `w`, plus the primary half of a `twotone` split when the part has one. A body with no detail at all gets its outline stroked. | `sec` layers at 40 %, the rest at 100 %, all at `1.5w` |

`dot` layers are filled in every style.

`ink` marks a closed part that is too small to keep an open inside: with a stroke of 1.5 its counter would be a sliver under 0.75 units, which shows as a white fleck. In Stroke, Twotone and Duotone an `ink` part is filled as well as stroked. Solid and Bulk are not affected. It is set on the AI mark, the pencil badge, the dots of a percent sign, a keyhole, a small bolt or crescent. A small ring that reads as a ring (a head, a wheel, a lens) stays open.

Whenever a layer is drawn only as a line (everything in Stroke and Twotone, the outline in Duotone, `out` and `cross` in Solid, the strokes in Bulk, line-only icons), its `line` path is used when it has one. Whenever it is filled, `d` is used and the part's `cut` circle masks the fill. The `cut` circle grows and shrinks with the stroke: `r + (w − 1.5) / 2`.

`reference/render.mjs` is these rules as code (it draws parts, not sketches). `reference/golden.json` holds a hash of its output for every icon, family and style at stroke 1.5; any other implementation must produce the same markup.

## 4. Derived icons

Derived icons are composed from a base and a modifier. Draw the base once; never redraw it per variant.

| Pattern                              | Rule                                                                                                                                                                                                                                                                                                              |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<base>-<modifier>` inside           | For bodies with free space (home, file, folder, calendar, message, shield, cloud, clipboard, bookmark, location, monitor, package, ticket). The modifier is an `in` layer (or a `hole` for heart, star, play, dot) centered in the body's free area, half-size 2.25 – 3.                                          |
| `<base>-<modifier>` corner           | For everything else. The base is scaled to 80 % toward the top-left (2, 2), cut by a circle at (18, 18) with radius 5.5, and the modifier is drawn at (18, 18) with half-size 2.9.                                                                                                                                |
| `user-<modifier>`                    | The small user (head at 9.5, 7.5) with the modifier at (19, 11).                                                                                                                                                                                                                                                  |
| `<symbol>-circle`, `<symbol>-square` | The symbol at the center with half-size 3.4 inside the circle (r 9.25) or the square (3.75 – 20.25).                                                                                                                                                                                                              |
| `<base>-off`                         | The base unchanged plus one `cross` layer from (4, 3.5) to (20, 20.5).                                                                                                                                                                                                                                            |
| `ai-<base>`                          | The base scaled to 86 % toward the bottom-left (2, 22), cut by a circle, and the four-point AI mark in the top-right: center (18.5, 5.5), radius 3.75 `rounded`; (18.25, 5.75), 3.1 `sharp`. Cut radius is the mark radius + 2.1. When the base needs the top-right corner, mirror the placement to the top-left. |
| `file-<ext>`                         | The top of an open page (down to y 12) and, under it with no box, the extension in the shared alphabet, its ink between y 14.25 and 21.75: two or three characters only. A longer name gets a symbol instead (`file-html` is `</>`, `file-json` is `{ }`).                                                        |

The modifier vocabulary is fixed: `add`, `minus`, `check`, `close`, `search`, `lock`, `edit`, `heart`, `star`, `alert`, `question`, `clock`, `up`, `down`, `settings`, `user`, `off`, plus `dot`, `code`, `play` where they make sense. Add a new modifier to the vocabulary before using it on one icon.

## Lettering

Every letter and digit inside an icon comes from one alphabet, `icons/reference/glyphs.json`: one skeleton per character, built for each family. A glyph is never redrawn by hand inside an icon.

- **Every glyph touches the cap line and the baseline with its ink.** A glyph is placed by the box of its ink, not of its centre line. A flat bar, a round end, a butt end, a corner and a point all reach the same two lines; in `sharp` a butt end is lengthened by half a stroke and a cut or pointed vertex is pushed out until its ink reaches the line.
- **One height and one baseline per icon.** No small digit beside a large letter (`heading-1` is H and 1 at one height, `oxygen` is O and 2).
- **One stroke of clear space between glyphs** (1.5 at stroke 1.5).
- Width classes: I is a single stem, 1 is 0.65 of the standard width, 0 is 0.85, M is 1.2, W is 1.3.

| Case                                                 | Ink height | Standard ink width       | Clear gap |
| ---------------------------------------------------- | ---------- | ------------------------ | --------- |
| Three characters (`file-pdf`, `bmi`, `signal-lte`)   | 7.5        | 4.5, up to 5.5 with room | 1.5       |
| One or two characters (`ad`, `signal-5g`, `file-js`) | 7.5        | 5.25 to 6                | 1.5       |
| Characters alone in the icon (`heading-1`, `oxygen`) | 12.5       | 7.4                      | 1.5       |

- Text is centered on x = 12 unless a shape beside it takes the room. Three characters at most; a longer name gets a symbol.
- Lettered icons never get `rtl: "mirror"`.
- Arabic letters are outside this alphabet.
- A single large letter that is the whole subject of an icon (`text-bold`, `parking`, `heading`) is a drawing of its own and does not use the alphabet.

## 5. Names and metadata

- Kebab-case, English, singular, the object first and the state last: `calendar-check`, not `check-calendar`.
- AI icons live in the category of their base, named `ai-<base>`. There is no AI category.
- Currency signs are `currency-<name>`. The riyal and dirham signs follow their official shape; Solid uses the official filled glyph through `override`.
- Brand and company logos are not part of the set.
- `aliases` are other names people look for the icon under (`attachment` has `paperclip`, `clip`, `attach`). Kebab-case English, two to five of them. An alias is never the name of an icon and is never used twice in the set, so it can stand for exactly one icon. When two names would be the same drawing, one icon stays and the other name becomes its alias.
- `tags.en` and `tags.ar` are search words: what the icon shows and what it is used for, and they may repeat across icons. Many tags still come from the names word by word; improve them when you touch an icon.
- `rtl: "mirror"` goes on icons whose meaning is a direction of travel or reading: arrows and chevrons that point left or right, `undo`, `redo`, `reply`, `forward`, `send`, `log-in`, `log-out`, lists and indents. Never on media controls, clocks, checks, search, text alignment, or anything that shows a real object.

## 6. Acceptance checklist

An icon is accepted when all of this holds in both families:

1. **Styles:** it reads in all five styles; in Bulk the important part is the solid one; in Solid no detail closes up.
2. **Stroke:** it reads at stroke 1, 1.5 and 2. Stroke 2.5 may lose detail but must not turn into a blob.
3. **Size:** it is recognizable at 16 px and clean at 20, 24 and 32 px.
4. **Color:** it uses `currentColor` only; no hard-coded color, no opacity other than the two tone values.
5. **Family:** `sharp` has no rounded leftovers and no miter spikes at stroke 2.
6. **Set:** it has the same visual weight as its neighbors in the subcategory.

Known results on the current set (measured on a 26-icon sample, both `rounded` and `sharp`):

- Stroke 1 to 2 holds in all five styles. At 2.5 the dense icons close up (`file-pdf`, `file-html`, `building-*`).
- `sharp` letters with acute angles spike at stroke 2 and above (`file-html`).
- Dense icons are not readable at 12 px and only partly at 16 px (file types, corner-derived icons).
- Icons with `"status": "review"` are known weak drawings; the `note` says why.

## 7. Adding or changing an icon

1. Pick the subcategory and the name (section 5). Check the name is free.
2. If it is a variant of an existing icon, compose it (section 4). Otherwise draw `rounded` on the grid first, then derive `sharp` by changing corners, caps and joins only.
3. Assign roles and flags (section 2). Start with `shape` for bodies, `in` for lines on them, `out` for lines beside them.
4. Write `source/icons/<name>.json` with both families and add the name to its subcategory in `source/categories.json`.
5. Render the five styles and run the checklist (section 6) at strokes 1, 1.5, 2 and sizes 16, 24.
6. Regenerate `reference/golden.json` in the same change. A golden that changes for an icon you did not touch is a bug.

Changing an existing icon follows steps 3 to 6. Remove `status` and `note` when a reviewed icon is fixed.

## 8. Sketches (the redraw)

A family of a redrawn icon is `{ "layers": [...] }`: the stroke drawing, split into paths, each with a role. The rules as code are `renderSketch` in `registry/okui/lib/icon-render.ts`, and `golden.json` holds its output.

**Keylines.** Content inside 2 – 22; circle diameter 20; square 19 (2.5 – 21.5). `sharp` is a redraw with butt ends and miter joins (limit 4): true circles stay circles, organic outlines keep their curves and only their vertices become sharp.

| Role     | What it is                                     | Solid                           | Bulk                       |
| -------- | ---------------------------------------------- | ------------------------------- | -------------------------- |
| `shape`  | the closed mass of the icon                    | filled                          | 40 %, or 100 % with `b1`   |
| `out`    | a frame you look through, a free line, a badge | line at 4/3 of the stroke       | the same; 40 % with `fade` |
| `in`     | a mark on a body                               | cut out, 7/6 of the stroke      | dark line, 7/6             |
| `hole`   | a closed inner shape                           | cut out                         | filled                     |
| `gap`    | a divider across a body (`wide` for a stripe)  | cut out, 1.5 (2)                | the same                   |
| `region` | the area a line encloses with the body (`rd`)  | cut out, set in by 1.25         | dark, unless `white`       |
| `mix`    | a line that starts on a body and leaves it     | light on the body, dark outside | dark                       |

| Flag             | Meaning                                                               |
| ---------------- | --------------------------------------------------------------------- |
| `sec`, `halfsec` | faded in Twotone: these paths, or the second half of an outline       |
| `duo`, `duoCut`  | takes the 40 % fill of Duotone; an area that fill leaves empty        |
| `b1`, `b1clip`   | a body, or an area of one, that stays solid in Bulk                   |
| `halo`, `slash`  | cuts a margin out of the bodies under it; the "off" line              |
| `anti`           | an "off" line on the other diagonal, for a body that lies along it    |
| `solid`, `clip`  | a closed path for the filled styles; cuts the filled path to a frame  |
| `thin`, `dot`    | an `out` line that is not heavier; a mark that stays round in `sharp` |
| `e`, `free`      | how far a region is set in; not set in from the body                  |
| `styles`         | `"line"` or `"fill"`: drawn only in those styles                      |

The secondary tone and the Duotone fill are both 40 %. In Bulk the faded `out` lines are one group at that tone, so two of them that cross do not read darker. Bulk never draws the outline of a body: a body is a flat 40 % shape with its details at full tone, which is what sets Bulk apart from Duotone. An icon of lines has two tones in Bulk too: give one line `fade`, or `halfsec` on an icon of one line. An icon of one line fades its second half in Twotone and in Bulk (`halfsec`). In Duotone a closed outline takes the fill (`duo`); an icon of open lines has none. In `sharp`, a small curve between two straight edges is a rounded corner left over: draw the corner. The AI mark keeps its drawn curves in both families. Check a sketch at strokes 1, 1.5 and 2 and at 16 and 24 px, as in section 6.
