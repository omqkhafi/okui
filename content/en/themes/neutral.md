---
title: Neutral
description: An opt-in achromatic theme with light and dark colors, a strong border and status colors.
kind: component
order: 1
item: theme-neutral
preview: theme-neutral
---

## Usage {#usage}

Install the theme once. It writes the color tokens to your global CSS, replacing the ones you have. Dark mode applies when a `dark` class is on an ancestor, normally `html`.

```tsx
<html lang="ar" dir="rtl" className="dark">
```

The page you are reading uses this theme, and the toggle in the header adds and removes the `dark` class.

## Tokens {#tokens}

| Token                                             | Use                                                                            |
| ------------------------------------------------- | ------------------------------------------------------------------------------ |
| `background`, `foreground`                        | The page and its text.                                                         |
| `card`, `popover`, `muted`, `secondary`, `accent` | Surfaces, each with a matching `-foreground` color.                            |
| `primary`                                         | Main actions, with `primary-foreground`.                                       |
| `border`, `input`                                 | Hairlines and field borders.                                                   |
| `border-strong`                                   | A border for the edge of a control, with at least 3:1 contrast.                |
| `ring`                                            | The focus ring color.                                                          |
| `success`, `warning`, `info`, `danger`            | Status colors, each with a `-foreground` color. `destructive` equals `danger`. |

The `chart-1` to `chart-5` and `sidebar` tokens from shadcn are defined too. Neutral colors have no chroma. Only the status colors carry a hue.

## Accessibility {#accessibility}

- Every text pair in the theme has at least 4.5:1 contrast, in light and in dark.
- The focus ring and `border-strong` have at least 3:1 contrast against the surfaces they sit on.
- Status colors are never the only signal: pair them with text or an icon.

## RTL {#rtl}

Colors do not depend on direction, so the theme works the same in right-to-left and left-to-right.
