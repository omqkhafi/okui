---
title: Foundation
description: The tokens, shape presets, utilities, messages and motion values every other item builds on.
kind: component
order: 1
item: foundation
preview: foundation
---

## Usage {#usage}

Foundation has no component to render. It adds CSS to your global stylesheet and three files to your project: `lib/okui/messages.ts`, `lib/okui/motion.ts` and `hooks/okui/use-messages.tsx`. Other items depend on it, so you rarely install it by hand.

```tsx
import { useMessages } from "@/hooks/okui/use-messages";

export function Retry() {
  const messages = useMessages();
  return <button type="button">{messages.tryAgain}</button>;
}
```

## Tokens {#tokens}

Tokens are CSS variables on `:root`, in the `ok` layer, so your own CSS can override them.

| Token              | Default                         | Use                                                                             |
| ------------------ | ------------------------------- | ------------------------------------------------------------------------------- |
| `--ok-dur-press`   | `120ms`                         | Press feedback. `hover` is 150ms, `popover` 180ms, `menu` 200ms, `modal` 300ms. |
| `--ok-ease-out`    | `cubic-bezier(0.16, 1, 0.3, 1)` | Default easing. `--ok-ease-in-out` and `--ok-ease-drawer` sit beside it.        |
| `--ok-press-scale` | `0.97`                          | Scale while pressed. Surfaces use `--ok-press-scale-surface`, `0.985`.          |
| `--ok-control-md`  | `32px`                          | Control height. `xs` is 24px, `sm` 28px, `lg` 36px.                             |
| `--ok-hit-min`     | `44px`                          | Minimum touch target.                                                           |
| `--ok-ring-width`  | `3px`                           | Focus ring width, with `--ok-ring-offset` at 2px.                               |
| `--ok-icon-stroke` | `1.5`                           | Icon stroke width.                                                              |
| `--ok-dir`         | `1`                             | `1` in left-to-right, `-1` in right-to-left. Set by `dir`.                      |
| `--ok-leading-ar`  | `1.75`                          | Line height for Arabic text.                                                    |
| `--ok-font-sans`   | system stack                    | System fonts with Noto Sans Arabic.                                             |

Under `prefers-reduced-motion: reduce`, every duration becomes 1ms and the press scales become 1.

## Shape presets {#shapes}

Set `data-ok-shape` on any element to change the radius of everything inside it. Without the attribute, the defaults apply.

| Preset    | Control     | Surface      | Badge       |
| --------- | ----------- | ------------ | ----------- |
| `sharp`   | 0           | 0            | 0           |
| `rounded` | `radius-xl` | `radius-xl`  | `radius-md` |
| `pill`    | full        | `radius-3xl` | full        |

Avatar and check radii follow the same presets. Components read `--ok-radius-control`, `--ok-radius-surface`, `--ok-radius-badge`, `--ok-radius-avatar` and `--ok-radius-check`, never a fixed radius.

## Utilities {#utilities}

Tailwind utilities from Foundation, used by every item.

| Utility         | Effect                                                                  |
| --------------- | ----------------------------------------------------------------------- |
| `ok-press`      | Scales down while pressed, with the press duration and easing.          |
| `ok-focus-ring` | A visible focus ring on `:focus-visible`.                               |
| `ok-hover`      | A subtle overlay on hover, only on devices that can hover.              |
| `ok-text`       | In Arabic, no letter spacing, no uppercase, and the Arabic line height. |

The attribute `data-ok-mirror` flips an element horizontally in right-to-left. `data-ok-icon` applies the icon stroke token to an SVG.

## Messages {#messages}

`lib/okui/messages.ts` exports the `en` and `ar` message sets, the `Messages` type, and `resolveMessages(lang)`, which returns the Arabic set for any `ar` language tag and English otherwise. Components never carry inline English.

`useMessages(lang?)` picks the language from its argument, then from `MessagesProvider`, then from the nearest `lang` attribute in the document. [Installation](/installation) shows where to place the provider.

## Motion values {#motion}

`lib/okui/motion.ts` has the same values as the CSS tokens, for animation code. They are plain numbers and arrays, so they work with any animation library.

```ts
import { DURATION, EASE_OUT, SPRING_PRESS } from "@/lib/okui/motion";

const transition = { duration: DURATION.popover, ease: EASE_OUT };
```

`DURATION_MS` holds milliseconds, `DURATION` seconds, and `PRESS_SCALE` and `PRESS_SCALE_SURFACE` the press scales. `SPRING_PRESS` and `SPRING_SWAP` are spring settings.

## Feedback seam {#feedback}

The feedback seam is a separate item, `@okui/feedback`. Components emit events such as `press`, `toggle`, `success` and `error`, each with a `source` of `pointer`, `keyboard` or `agent`. By default nothing handles them. A provider can handle them without changing any component.

```install
@okui/feedback
```

```tsx
import { FeedbackProvider } from "@/lib/okui/feedback";

const handlers = { success: ({ source }) => console.log("success from", source) };

export function Providers({ children }: { children: React.ReactNode }) {
  return <FeedbackProvider handlers={handlers}>{children}</FeedbackProvider>;
}
```

Keep `handlers` stable, defined outside the component or memoized.

## Accessibility {#accessibility}

- `ok-focus-ring` gives every control a visible focus ring, and the ring color has at least 3:1 contrast on the neutral theme.
- `--ok-hit-min` sets 44px as the touch target size.
- Reduced-motion users get 1ms durations and no press scaling.

## RTL {#rtl}

- `--ok-dir` follows the `dir` attribute of the nearest ancestor, so mirrored elements follow the direction of their own container.
- Arabic text uses `ok-text` for the right letter spacing and line height.
- All CSS in Foundation uses logical properties, with no physical left or right.
