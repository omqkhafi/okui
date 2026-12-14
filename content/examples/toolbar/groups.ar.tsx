"use client";

import { useState } from "react";

import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from "@/components/okui/toolbar";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `spacing={0}` joins a group into one segment. `disabled` on a group disables all of it, and its
// controls stay reachable so they can be explained. `ms-auto` pushes what follows to the end of the bar.
export default function ToolbarGroupsExample() {
  const outcome = useOutcome(); // @outcome
  const [zoom, setZoom] = useState(100);
  const [versions, setVersions] = useState(0);
  const [shown, setShown] = useState(0);
  const [preview, setPreview] = useState(false);
  const zoomTo = (next: number) => setZoom(Math.min(200, Math.max(50, next)));

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Toolbar fullWidth aria-label="إجراءات المحرر">
        <ToolbarGroup spacing={0} aria-label="التكبير">
          <ToolbarButton aria-label="تصغير" onClick={() => zoomTo(zoom - 25)}>
            −
          </ToolbarButton>
          <ToolbarButton aria-label={`${zoom}%، إعادة التكبير`} onClick={() => zoomTo(100)}>
            {zoom}%
          </ToolbarButton>
          <ToolbarButton aria-label="تكبير" onClick={() => zoomTo(zoom + 25)}>
            +
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator />
        <ToolbarGroup aria-label="السجل" disabled={versions === 0}>
          <ToolbarButton onClick={() => setShown(Math.max(1, shown - 1))}>الأقدم</ToolbarButton>
          <ToolbarButton onClick={() => setShown(Math.min(versions, shown + 1))}>
            الأحدث
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator className="ms-auto" />
        <ToolbarButton onClick={() => setPreview(!preview)}>معاينة</ToolbarButton>
        <ToolbarButton
          variant="default"
          onClick={() => {
            setVersions(versions + 1);
            setShown(versions + 1);
            outcome(versions + 1, "الإصدار"); // @outcome
          }}
        >
          نشر
        </ToolbarButton>
      </Toolbar>
      <div className="h-32 overflow-hidden rounded-(--ok-radius-surface) bg-card p-4 shadow-md">
        <p style={{ fontSize: `${zoom}%` }}>
          {preview ? "معاينة: كما سيراها القارئ." : "مسودة: انتقل الإطلاق إلى الخميس."}
        </p>
        <p role="status" className="text-sm font-medium text-success">
          {versions ? `الإصدار ${shown} / ${versions}` : ""}
        </p>
      </div>
    </div>
  );
}
