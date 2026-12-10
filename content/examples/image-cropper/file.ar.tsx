"use client";

import { useState } from "react";

import { ImageCropper } from "@/components/okui/image-cropper";

// `file` takes a File or a Blob and shows it through an object URL that is let go of when it
// changes. `onFileChange` adds a button that picks a file, and the empty cropper invites you to.
export default function ImageCropperFileExample() {
  const [file, setFile] = useState<File>();
  return (
    <ImageCropper
      aria-label="الصورة المراد قصها"
      alt="الصورة التي اخترتها"
      file={file}
      onFileChange={setFile}
      ratios
      onSave={(cropped) => console.log(cropped)}
    />
  );
}
