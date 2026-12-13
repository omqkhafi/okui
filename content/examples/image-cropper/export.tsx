"use client";

import { useEffect, useState } from "react";

import { ImageCropper, type CropOutput } from "@/components/okui/image-cropper";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// `output` says what the Crop button writes: the type, the quality for JPEG and WebP, the width or
// the height, and what comes back (`as`): a File, a Blob, a data URL or a canvas.
const photo = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7cac"/><stop offset="1" stop-color="#f2b880"/></linearGradient></defs><rect width="640" height="420" fill="url(#s)"/><circle cx="470" cy="140" r="52" fill="#fff3d6"/><path d="M0 300 150 170 260 270 380 150 520 280 640 220V420H0z" fill="#3b5b7a"/><path d="M0 350Q160 290 320 340T640 320V420H0z" fill="#2c4a3e"/><path d="M96 342V262l24-24 24 24v80z" fill="#f5e6c8"/></svg>`,
)}`;

export default function ImageCropperExportExample() {
  const [type, setType] = useState("image/webp");
  const [width, setWidth] = useState("320");
  const [result, setResult] = useState<{ url: string; size: number }>();

  useEffect(
    () => () => {
      if (result) URL.revokeObjectURL(result.url);
    },
    [result],
  );

  const output: CropOutput = { type, width: Number(width), quality: 0.8 };
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
        <span>Type</span>
        <ToggleGroup
          aria-label="Type"
          variant="outline"
          size="sm"
          deselectable={false}
          value={[type]}
          onValueChange={(next) => setType(next[0] ?? type)}
        >
          <ToggleGroupItem value="image/png">PNG</ToggleGroupItem>
          <ToggleGroupItem value="image/jpeg">JPEG</ToggleGroupItem>
          <ToggleGroupItem value="image/webp">WebP</ToggleGroupItem>
        </ToggleGroup>
        <span>Width</span>
        <ToggleGroup
          aria-label="Width"
          variant="outline"
          size="sm"
          deselectable={false}
          value={[width]}
          onValueChange={(next) => setWidth(next[0] ?? width)}
        >
          <ToggleGroupItem value="160">160</ToggleGroupItem>
          <ToggleGroupItem value="320">320</ToggleGroupItem>
          <ToggleGroupItem value="640">640</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <ImageCropper
        aria-label="Photo"
        alt="Mountains at sunset"
        src={photo}
        ratios
        output={output}
        onSave={(file) => {
          const blob = file as File;
          setResult({ url: URL.createObjectURL(blob), size: blob.size });
        }}
      />
      {result ? (
        <figure className="flex flex-col items-center gap-2">
          <div
            role="img"
            aria-label="The cropped photo"
            style={{ backgroundImage: `url(${result.url})` }}
            className="h-32 w-48 rounded-(--ok-radius-surface) border border-border bg-contain bg-center bg-no-repeat"
          />
          <figcaption className="text-xs text-muted-foreground tabular-nums">
            {result.size} bytes
          </figcaption>
        </figure>
      ) : null}
    </div>
  );
}
