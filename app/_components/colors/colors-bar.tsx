// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect } from "react";

import { Segmented } from "@/components/okui/segmented";

import { COLOR_FORMATS, isColorFormat } from "../../_lib/colors-page";
import type { SiteMessages } from "../../_lib/messages";
import { DockedBar } from "../layout/docked-bar";
import { ColorsJump } from "./colors-jump";
import { readFormatFromAddress, setFormat, useFormat, useNotice } from "./colors-store";

type Messages = SiteMessages["colorsPage"];

/**
 * The toolbar that stays under the header, one row: the format every color is shown and copied
 * in, the families to jump to, and a short line on what a press does. It draws one edge, under
 * it, once the page has scrolled beneath it. It also holds the notice that says what was copied,
 * which a screen reader hears as a polite status.
 */
export function ColorsBar({ m }: { m: Messages }) {
  const format = useFormat();
  const notice = useNotice();
  useEffect(() => readFormatFromAddress(), []);

  return (
    <>
      <DockedBar className="colors-bar">
        <div className="colors-formats">
          <Segmented
            size="sm"
            aria-label={m.format}
            value={format}
            onValueChange={(next) => isColorFormat(next) && setFormat(next)}
            options={COLOR_FORMATS.map((id) => ({ value: id, label: m.formats[id] }))}
          />
        </div>
        <ColorsJump m={m} />
        <p className="colors-hint">{m.hint}</p>
      </DockedBar>
      <div
        role="status"
        aria-live="polite"
        className="colors-toast"
        data-open={notice ? "" : undefined}
        data-ok={notice?.ok === false ? "false" : undefined}
      >
        {notice ? <span dir="auto">{notice.text}</span> : null}
      </div>
    </>
  );
}
