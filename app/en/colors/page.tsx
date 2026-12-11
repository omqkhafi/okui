// SPDX-License-Identifier: Apache-2.0
import { ColorsPage, colorsMetadata } from "../../_components/colors/colors-page";

export const generateMetadata = () => colorsMetadata("en");

export default function Page() {
  return <ColorsPage locale="en" />;
}
