// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { Fixtures } from "./fixtures";

export const metadata: Metadata = { title: "Bare field fixtures" };

export default function Page() {
  return <Fixtures />;
}
