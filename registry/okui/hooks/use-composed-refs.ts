// SPDX-License-Identifier: Apache-2.0
"use client";

import { useMemo, type Ref, type RefCallback } from "react";

/** One ref callback that sets every ref it is given, and clears each one in turn. */
function composeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (node) => {
    const cleanups = refs.map((ref) => {
      if (typeof ref === "function") return ref(node);
      if (ref) ref.current = node;
      return undefined;
    });
    return () => {
      refs.forEach((ref, index) => {
        const cleanup = cleanups[index];
        if (typeof cleanup === "function") cleanup();
        else if (typeof ref === "function") ref(null);
        else if (ref) ref.current = null;
      });
    };
  };
}

export function useComposedRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  // The refs are the dependency list: the callback changes only when one of them does.
  // oxlint-disable-next-line react/use-memo, react-hooks/exhaustive-deps
  return useMemo(() => composeRefs(...refs), refs);
}
