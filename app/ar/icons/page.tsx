// SPDX-License-Identifier: Apache-2.0
import { IconsPage, iconsMetadata } from "../../_components/icons/icons-page";

export const generateMetadata = () => iconsMetadata("ar");

export default function Page() {
  return <IconsPage locale="ar" />;
}
