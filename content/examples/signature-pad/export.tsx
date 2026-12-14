"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/okui/button";
import { SignaturePad, createSignaturePadController } from "@/components/okui/signature-pad";

// A controller reads the pad from anywhere. `toDataURL` draws a PNG at the scale you give it and
// `toSVG` writes a standalone file; both trim the empty margin and use print inks, whatever theme
// the page is in. `downloadFormats` adds buttons that save either file.
export default function SignaturePadExportExample() {
  const controller = useMemo(() => createSignaturePadController(), []);
  const [png, setPng] = useState("");
  const [size, setSize] = useState("");
  return (
    <div className="flex flex-col items-start gap-3">
      <SignaturePad controller={controller} downloadFormats={["png", "svg"]} fileName="signature" />
      <Button
        variant="secondary"
        size="sm"
        onClick={async () => {
          setPng(await controller.toDataURL({ scale: 3, background: "#ffffff" }));
          setSize(`${controller.toSVG().length}`);
        }}
      >
        Preview the PNG
      </Button>
      {png ? (
        <div className="flex items-center gap-3">
          <div
            role="img"
            aria-label="Exported signature"
            className="h-16 w-40 rounded-(--ok-radius-control) border border-border bg-contain bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${png})` }}
          />
          <span className="text-sm text-muted-foreground">SVG: {size} characters</span>
        </div>
      ) : null}
    </div>
  );
}
