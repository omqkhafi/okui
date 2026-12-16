// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { Popups } from "./popups";

export const metadata: Metadata = { title: "Popup surfaces" };

export default function Page() {
  return <Popups />;
}
