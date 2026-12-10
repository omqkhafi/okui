"use client";

import { FileDropzone } from "@/components/okui/file-dropzone";

// The list is inside the box, and once it holds three files the prompt folds into a slim bar.
export default function FileDropzoneInsideExample() {
  return (
    <div className="w-lg max-w-full">
      <FileDropzone
        aria-label="الإيصالات"
        listPlacement="inside"
        compactAt={3}
        accept={["image/*", ".pdf"]}
        maxFiles={8}
        maxSize={5 * 1024 * 1024}
      />
    </div>
  );
}
