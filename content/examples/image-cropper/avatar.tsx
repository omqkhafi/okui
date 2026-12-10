"use client";

import { useEffect, useState } from "react";

import { Avatar, AvatarImage } from "@/components/okui/avatar";
import { ImageCropper } from "@/components/okui/image-cropper";

// A frame keeps the round crop still and pans and zooms the photo under it: drag the photo, turn
// the wheel, pinch, or move the zoom. Save Avatar writes a 128 pixel round file.
const photo = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7cac"/><stop offset="1" stop-color="#f2b880"/></linearGradient></defs><rect width="640" height="420" fill="url(#s)"/><circle cx="470" cy="140" r="52" fill="#fff3d6"/><path d="M0 300 150 170 260 270 380 150 520 280 640 220V420H0z" fill="#3b5b7a"/><path d="M0 350Q160 290 320 340T640 320V420H0z" fill="#2c4a3e"/><path d="M96 342V262l24-24 24 24v80z" fill="#f5e6c8"/></svg>`,
)}`;

export default function ImageCropperAvatarExample() {
  const [avatar, setAvatar] = useState<string>();

  // The file lives as an object URL, which is let go of when it is replaced.
  useEffect(
    () => () => {
      if (avatar) URL.revokeObjectURL(avatar);
    },
    [avatar],
  );

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <ImageCropper
        aria-label="Profile photo"
        alt="Mountains at sunset"
        src={photo}
        mode="frame"
        shape="circle"
        aspectRatio={1}
        maxZoom={4}
        controls={["zoom", "rotate", "reset"]}
        output={{ type: "image/webp", width: 128, quality: 0.9 }}
        onSave={(file) => setAvatar(URL.createObjectURL(file as File))}
      />
      {avatar ? (
        <Avatar size="xl">
          <AvatarImage src={avatar} alt="Your new avatar" />
        </Avatar>
      ) : null}
    </div>
  );
}
