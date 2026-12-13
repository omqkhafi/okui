// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui radio-group component.
//
// MIT License
//
// Copyright (c) 2023 shadcn
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
"use client";

import {
  Radio as RadioPrimitive,
  RadioGroup as RadioGroupPrimitive,
  RadioIndicator as RadioIndicatorPrimitive,
} from "@ui-sdk/react/radio";
import { LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { useBlockedPress } from "@/hooks/okui/use-blocked-press";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { CHOICE_SIZE, CHOICE_SURFACE } from "@/lib/okui/choice";
import { CONTROL_FOCUS_EDGED } from "@/lib/okui/look-maps";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { SPRING_SWAP } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

type Size = keyof typeof CHOICE_SIZE;

// Motion loads on demand, as in Button and Field: the glide needs its layout features, which
// arrive after the first paint. Until then the dot is simply where it is.
const loadFeatures = () => import("motion/react").then((mod) => mod.domMax);

type GroupContextValue = {
  /** Names the shared layout of this group, so two groups on a page never trade dots. */
  id: string;
  reduced: boolean;
  /** False until the group has rendered once, so a dot that is there from the start does not animate in. */
  armed: React.RefObject<boolean>;
};

const GroupContext = React.createContext<GroupContextValue | null>(null);

type RadioProps = Omit<React.ComponentProps<typeof RadioGroupPrimitive>, "className" | "render"> & {
  className?: string;
  /** Box size of the items: 14, 16 or 20 px. An item may set its own. */
  size?: Size;
};

/**
 * One value out of several, with one tab stop and arrow keys between the items. A vertical grid
 * by default; pass a class such as `flex gap-6` for a row. The dot glides from one item to the
 * next. Name it with a Field, an `aria-label` or `aria-labelledby`.
 */
function Radio({ className, size, onValueChange, ...props }: RadioProps) {
  const id = React.useId();
  const reduced = useReducedMotion() ?? false;
  const emit = useFeedback();
  const armed = React.useRef(false);
  React.useEffect(() => {
    armed.current = true;
  }, []);

  const handleChange: NonNullable<RadioProps["onValueChange"]> = (value, details) => {
    onValueChange?.(value, details);
    // One event per choice. A reset, a restored value or a controller is not a choice, and neither
    // is a change the page canceled.
    const source = feedbackSource(details.source);
    if (!source || details.canceled || value === null) return;
    emit("select", { source });
  };

  const context = React.useMemo(() => ({ id, reduced, armed }), [id, reduced]);

  return (
    <GroupContext.Provider value={context}>
      <LazyMotion features={loadFeatures}>
        <MotionConfig reducedMotion="user">
          <RadioGroupPrimitive
            data-size={size}
            className={cn("grid gap-3", size && CHOICE_SIZE[size], className)}
            onValueChange={handleChange}
            {...props}
          />
        </MotionConfig>
      </LazyMotion>
    </GroupContext.Provider>
  );
}

type RadioItemProps = Omit<
  React.ComponentProps<typeof RadioPrimitive>,
  "className" | "children" | "render"
> & {
  className?: string;
  /** Box size for this item alone. Left out, it follows its group. */
  size?: Size;
};

// The dot. It is the one shared element of the group: the checked item renders it, so choosing
// another item unmounts it here and mounts it there, and the shared `layoutId` moves it between
// the two real positions, in either direction of the page. It sits in the flow of the box, so the
// box's own centering places it and nothing is measured from the left or right.
function Dot({ className, ref, ...props }: React.ComponentProps<"span">) {
  const group = React.useContext(GroupContext);
  // Read once, when this dot first renders: a dot that is part of the first render (the server's,
  // or a group that mounts already holding a value) has nothing to animate from.
  const [appears] = React.useState(() => Boolean(group?.armed.current));
  const reduced = group?.reduced ?? false;
  return (
    <m.span
      {...(props as unknown as React.ComponentProps<typeof m.span>)}
      ref={ref}
      layoutId={group ? `${group.id}-dot` : undefined}
      // Motion corrects the scale of a glide only for a radius it knows about.
      style={{ borderRadius: 9999 }}
      className={cn("size-1/2 bg-primary-foreground", className)}
      initial={appears && !reduced ? { scale: 0.5, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={reduced ? { duration: 0 } : SPRING_SWAP}
    />
  );
}

function RadioItem({ className, size, ref, ...props }: RadioItemProps) {
  const { variant: look } = useFieldLook({});
  const blocked = useBlockedPress();
  const composed = useComposedRefs(ref, blocked);
  return (
    <RadioPrimitive
      ref={composed}
      data-size={size}
      className={cn(
        CHOICE_SURFACE,
        CONTROL_FOCUS_EDGED[look],
        "rounded-(--ok-radius-full)",
        size && CHOICE_SIZE[size],
        className,
      )}
      {...props}
    >
      <RadioIndicatorPrimitive render={(rendered) => <Dot {...rendered} />} />
    </RadioPrimitive>
  );
}

export { Radio, RadioItem };
export type { RadioItemProps, RadioProps };
