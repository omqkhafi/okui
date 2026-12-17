// SPDX-License-Identifier: Apache-2.0
"use client";

import { createContext, useContext } from "react";

import type { ControlSize } from "@/lib/okui/control";

// The control size of the field a part sits in. A field that holds parts of its own (a Prompt Input
// holds attachment chips and a context chip) sets it, and the part takes its size from it: a chip is
// two rungs below the field (`controlBelow` in lib/okui/control.ts), so it sits with the same room
// around it at every size. Outside a field it is `undefined` and the part uses its own default.
const FieldSizeContext = createContext<ControlSize | undefined>(undefined);

/** Sets the control size of the field below it. */
export const FieldSizeProvider = FieldSizeContext.Provider;

/** The control size of the field around this part, or `undefined` outside one. */
export function useFieldSize(): ControlSize | undefined {
  return useContext(FieldSizeContext);
}
