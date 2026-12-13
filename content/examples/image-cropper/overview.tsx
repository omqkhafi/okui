"use client";

import { useState } from "react";

import { ImageCropper } from "@/components/okui/image-cropper";

// Drag the crop or one of its handles, pick a ratio, then press Crop. The result is a data URL, 240
// pixels wide, at the crop's ratio.
const photo = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7cac"/><stop offset="1" stop-color="#f2b880"/></linearGradient></defs><rect width="640" height="420" fill="url(#s)"/><circle cx="470" cy="140" r="52" fill="#fff3d6"/><path d="M0 300 150 170 260 270 380 150 520 280 640 220V420H0z" fill="#3b5b7a"/><path d="M0 350Q160 290 320 340T640 320V420H0z" fill="#2c4a3e"/><path d="M96 342V262l24-24 24 24v80z" fill="#f5e6c8"/></svg>`,
)}`;

export default function ImageCropperOverviewExample() {
  const [result, setResult] = useState<string>();
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <ImageCropper
        aria-label="Profile photo"
        alt="Mountains at sunset"
        src={photo}
        ratios
        output={{ as: "dataURL", width: 240 }}
        onSave={(url) => setResult(url as string)}
      />
      {result ? (
        <div
          role="img"
          aria-label="The cropped photo"
          style={{ backgroundImage: `url(${result})` }}
          className="h-32 w-48 rounded-(--ok-radius-surface) border border-border bg-contain bg-center bg-no-repeat"
        />
      ) : null}
    </div>
  );
}
