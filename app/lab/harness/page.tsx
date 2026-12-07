// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { Harness } from "./harness";

export const metadata: Metadata = { title: "Button harness" };

export default function Page() {
  return <Harness />;
}
