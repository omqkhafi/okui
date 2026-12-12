// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect } from "react";

// Marks the page once the browser has taken it over, so tests and scripts know that controls work.
export function Ready() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
    performance.mark("ok-hydrated");
  }, []);
  return null;
}
