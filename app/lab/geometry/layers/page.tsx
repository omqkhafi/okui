// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { Surfaces } from "./surfaces";

export const metadata: Metadata = { title: "Layers" };

export default function Page() {
  return <Surfaces />;
}
