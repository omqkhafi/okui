// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import type { FieldVariant } from "@/hooks/okui/use-field-look";
import type { FieldSize } from "@/lib/okui/inset";

/** What a field inside an Input group reads: the group owns the box, the size and the variant. */
export type InputGroupContextValue = {
  readonly grouped: true;
  readonly size: FieldSize;
  readonly variant: FieldVariant;
};

const InputGroupContext = React.createContext<InputGroupContextValue | null>(null);

/**
 * Marks a tree as an Input group so fields inside it draw as grouped controls.
 */
export function InputGroupProvider({
  size,
  variant,
  children,
}: {
  size: FieldSize;
  variant: FieldVariant;
  children: React.ReactNode;
}) {
  const value = React.useMemo(() => ({ grouped: true as const, size, variant }), [size, variant]);
  return <InputGroupContext.Provider value={value}>{children}</InputGroupContext.Provider>;
}

/**
 * The nearest Input group, or `null` when the field is on its own.
 */
export function useInputGroup(): InputGroupContextValue | null {
  return React.useContext(InputGroupContext);
}
