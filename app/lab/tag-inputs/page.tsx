// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { Fixtures } from "./fixtures";

export const metadata: Metadata = { title: "Tag Input fixtures" };

// Fields for the browser specs. It is a fixture, not a demo: each one has a name and prints what
// it holds, so a spec reads the value instead of the markup.
export default function Page() {
  return <Fixtures />;
}
