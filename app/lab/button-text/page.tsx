// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { TextLab } from "./text-lab";

export const metadata: Metadata = { title: "Button text effects" };

export default function Page() {
  return <TextLab />;
}
