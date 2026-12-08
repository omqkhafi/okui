// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui label component.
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

import { Label as LabelPrimitive } from "@ui-sdk/react/label";
import * as React from "react";

import { cn } from "@/lib/utils";

type LabelProps = Omit<React.ComponentProps<typeof LabelPrimitive>, "className"> & {
  className?: string;
  /** Draws the required marker. The control carries `required`; the marker is only for eyes. */
  required?: boolean;
};

// The line height comes from the page and, in Arabic, from the token: no `leading-none`, which
// cuts the marks above and below Arabic letters. The marker is generated content with an empty
// alternative, so a screen reader hears "required" from the control once and not a star as well.
// Field labels wear the same look.
const labelClassName = [
  "ok-text flex w-fit items-center gap-2 text-sm font-medium select-none data-disabled:opacity-50",
  "data-required:after:-ms-1.5 data-required:after:text-destructive data-required:after:content-['*'_/_'']",
].join(" ");

function Label({ className, required, ...props }: LabelProps) {
  return (
    <LabelPrimitive
      data-required={required ? "" : undefined}
      className={cn(labelClassName, className)}
      {...props}
    />
  );
}

export { Label, labelClassName };
export type { LabelProps };
