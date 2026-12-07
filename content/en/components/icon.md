---
title: Icon
description: A Hugeicons wrapper with a token stroke width, accessible naming and automatic mirroring of directional icons.
kind: component
order: 2
item: icon
preview: icon
---

## Usage {#usage}

Installing Icon also installs Foundation and adds the two Hugeicons packages, `@hugeicons/react` and `@hugeicons/core-free-icons`.

```tsx
import { ArrowRight01Icon, Search01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";

export function Example() {
  return (
    <>
      <Icon icon={Search01Icon} />
      <Icon icon={ArrowRight01Icon} />
      <Icon icon={ArrowRight01Icon} flip="never" />
      <Icon icon={Search01Icon} aria-label="Search" />
    </>
  );
}
```

The second icon points the other way in right-to-left. The third stays fixed. The last one is exposed to assistive technology with the name "Search".

## Props {#props}

| Prop          | Type                | Default            | Description                                                                                       |
| ------------- | ------------------- | ------------------ | ------------------------------------------------------------------------------------------------- |
| `icon`        | `IconSvgElement`    | required           | The icon from `@hugeicons/core-free-icons`.                                                       |
| `size`        | `number`            | `20`               | Width and height in pixels.                                                                       |
| `strokeWidth` | `number`            | `--ok-icon-stroke` | Stroke width for this icon. Without it, the token `1.5` applies.                                  |
| `flip`        | `"auto" \| "never"` | `"auto"`           | `auto` mirrors directional icons in right-to-left. `never` keeps the icon as drawn.               |
| `aria-label`  | `string`            | none               | Makes the icon an image with this name. Without it, the icon is hidden from assistive technology. |

Other props of the Hugeicons component, such as `className`, pass through.

## Accessibility {#accessibility}

- An icon is decorative by default: `aria-hidden` is set and it is not focusable.
- Add `aria-label` when the icon carries meaning on its own. It then has the role `img`.
- For an icon-only button, name the button, not the icon.

## RTL {#rtl}

- Directional icons mirror by themselves. These are the arrows, chevrons, undo and redo, and send and reply families. `isDirectionalIcon(icon)` tells you whether an icon is in that set.
- Checks, search, clocks and media controls never mirror, even with `flip="auto"`.
- Mirroring is done by Foundation's `data-ok-mirror` rule from the `dir` attribute, so set `dir` on `html` or on the container.
