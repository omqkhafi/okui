"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  ImageCropper,
  createImageCropperController,
  type ImageCrop,
} from "@/components/okui/image-cropper";

// Pass `crop` and keep it in `onCropChange`. `onCropCommit` runs once, when a drag, a key press or
// the wheel ends: the place to save. A controller changes the crop from anywhere.
const photo = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7cac"/><stop offset="1" stop-color="#f2b880"/></linearGradient></defs><rect width="640" height="420" fill="url(#s)"/><circle cx="470" cy="140" r="52" fill="#fff3d6"/><path d="M0 300 150 170 260 270 380 150 520 280 640 220V420H0z" fill="#3b5b7a"/><path d="M0 350Q160 290 320 340T640 320V420H0z" fill="#2c4a3e"/><path d="M96 342V262l24-24 24 24v80z" fill="#f5e6c8"/></svg>`,
)}`;

export default function ImageCropperControlledExample() {
  const [crop, setCrop] = useState<ImageCrop>();
  const [controller] = useState(createImageCropperController);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <ImageCropper
        aria-label="Photo"
        alt="Mountains at sunset"
        src={photo}
        crop={crop}
        onCropChange={setCrop}
        controller={controller}
        controls={false}
      />
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => controller.setZoom(2)}>
          Zoom 2×
        </Button>
        <Button variant="secondary" size="sm" onClick={() => controller.rotate()}>
          Rotate
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setCrop(undefined)}>
          Reset to the first crop
        </Button>
      </div>
      <pre dir="ltr" className="text-xs text-muted-foreground">
        {crop ? JSON.stringify(crop) : "…"}
      </pre>
    </div>
  );
}
