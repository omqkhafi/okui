// SPDX-License-Identifier: Apache-2.0
import { Logo } from "../logo";

// The wordmark closes the page at the full width.
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Logo className="site-footer-mark" />
    </footer>
  );
}
