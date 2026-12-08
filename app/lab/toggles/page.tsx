// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { Fixtures } from "./fixtures";

export const metadata: Metadata = { title: "Switch and Toggle fixtures" };

export default function Page() {
  return <Fixtures />;
}
