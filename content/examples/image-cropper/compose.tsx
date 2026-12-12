"use client";

import {
  ImageCropper,
  ImageCropperFlip,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSave,
  ImageCropperSelection,
  ImageCropperStatus,
  ImageCropperViewport,
  ImageCropperZoom,
} from "@/components/okui/image-cropper";

// Pass the parts as children to lay the cropper out yourself: the picture and the crop area go in
// the viewport, handles sit beside the crop area, and the rest can go anywhere inside the root.
const photo = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7cac"/><stop offset="1" stop-color="#f2b880"/></linearGradient></defs><rect width="640" height="420" fill="url(#s)"/><circle cx="470" cy="140" r="52" fill="#fff3d6"/><path d="M0 300 150 170 260 270 380 150 520 280 640 220V420H0z" fill="#3b5b7a"/><path d="M0 350Q160 290 320 340T640 320V420H0z" fill="#2c4a3e"/><path d="M96 342V262l24-24 24 24v80z" fill="#f5e6c8"/></svg>`,
)}`;

export default function ImageCropperComposeExample() {
  return (
    <ImageCropper
      aria-label="Cover photo"
      src={photo}
      aspectRatio={3}
      onSave={(file) => console.log(file)}
    >
      <ImageCropperViewport>
        <ImageCropperImage alt="Mountains at sunset" />
        <ImageCropperSelection>
          <ImageCropperGrid visible="always" />
        </ImageCropperSelection>
        <ImageCropperHandle position="nw" />
        <ImageCropperHandle position="se" />
        <ImageCropperStatus />
      </ImageCropperViewport>
      <div className="flex items-center gap-2">
        <ImageCropperRotate />
        <ImageCropperFlip />
        <ImageCropperZoom aria-label="Zoom" />
        <ImageCropperSave>Crop</ImageCropperSave>
      </div>
    </ImageCropper>
  );
}
