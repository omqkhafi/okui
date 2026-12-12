// SPDX-License-Identifier: Apache-2.0
"use client";

import { createContext } from "react";

import type { LookCode } from "./look-cookie";

/** The look the server drew this page in; `null` on the canonical (default look) page. */
export const ServerLookContext = createContext<LookCode | null>(null);
