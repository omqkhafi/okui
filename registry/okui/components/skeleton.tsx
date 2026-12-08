// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui skeleton component.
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
import * as React from "react";

import { cn } from "@/lib/utils";

type SkeletonAnimation = "shimmer" | "pulse" | "none";

type SkeletonProps = Omit<React.ComponentProps<"div">, "children"> & {
  /**
   * How the placeholder moves. `shimmer` is a soft highlight along the reading direction, `pulse`
   * is the opacity breathing, `none` never moves. Under reduced motion `shimmer` is the pulse.
   */
  animation?: SkeletonAnimation;
};

/**
 * A placeholder for content that is on its way: a block the size and shape of what will replace
 * it. Size and shape come from `className`; the default radius is a control's, so it stands in
 * for a field or a button, and the shape presets apply. It is hidden from assistive technology:
 * the region that loads says so once (`aria-busy`, or one Loader or status element).
 */
function Skeleton({ className, animation = "shimmer", ...props }: SkeletonProps) {
  return (
    <div
      {...props}
      aria-hidden="true"
      data-slot="skeleton"
      data-animation={animation}
      className={cn("ok-skeleton rounded-(--ok-radius-control)", className)}
    />
  );
}

export { Skeleton };
export type { SkeletonAnimation, SkeletonProps };
