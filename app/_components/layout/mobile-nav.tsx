// SPDX-License-Identifier: Apache-2.0
"use client";

import { useRef, type ReactNode } from "react";

import { Icon } from "@/components/okui/icon";
import { CloseIcon } from "@/lib/okui/icons/close";
import { MenuIcon } from "@/lib/okui/icons/menu";

import { CONTROL_ICON } from "../control";

// The drawer is a native modal dialog: it traps focus, closes on Escape and gives focus back to
// the button that opened it, with no script of our own for any of that.
export function MobileNav({
  label,
  closeLabel,
  className = CONTROL_ICON,
  children,
}: {
  label: string;
  closeLabel: string;
  /** The look of the button that opens the drawer. */
  className?: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className={`${className} lg:hidden`}
        aria-label={label}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <Icon icon={MenuIcon} />
      </button>
      <dialog
        ref={dialog}
        aria-label={label}
        className="drawer"
        onClick={(event) => {
          const target = event.target as Element;
          // The backdrop, or any link inside the drawer, closes it.
          if (target === dialog.current || target.closest("a")) dialog.current?.close();
        }}
      >
        <div className="drawer-bar">
          <button
            type="button"
            className={CONTROL_ICON}
            aria-label={closeLabel}
            onClick={() => dialog.current?.close()}
          >
            <Icon icon={CloseIcon} />
          </button>
        </div>
        {children}
      </dialog>
    </>
  );
}
