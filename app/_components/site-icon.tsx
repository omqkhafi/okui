// SPDX-License-Identifier: Apache-2.0
import { Icon as OkuiIcon, type IconProps } from "@/components/okui/icon";

/**
 * The icon of the site's own chrome: Twotone, the style the header and the sidebar are drawn in.
 * It is Icon with `variant="twotone"` as its default, so a page that wants another style says so.
 * The library's Icon stays Stroke by default; examples and the pages that show the icon set use it
 * directly.
 */
export function Icon(props: IconProps) {
  // An element of your own has no styles to choose from.
  if (props.icon === undefined) return <OkuiIcon {...props} />;
  return <OkuiIcon variant="twotone" {...props} />;
}
