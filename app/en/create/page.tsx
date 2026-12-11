// SPDX-License-Identifier: Apache-2.0
import { CreatePage, createMetadata } from "../../_components/create/create-page";

export const generateMetadata = () => createMetadata("en");

export default function Page() {
  return <CreatePage locale="en" />;
}
