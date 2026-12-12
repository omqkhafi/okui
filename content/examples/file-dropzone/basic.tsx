"use client";

import { FileDropzone } from "@/components/okui/file-dropzone";

export default function FileDropzoneBasicExample() {
  return (
    <div className="w-lg max-w-full">
      <FileDropzone
        aria-label="Attachments"
        accept={["image/*", ".pdf"]}
        maxFiles={5}
        maxSize={5 * 1024 * 1024}
      />
    </div>
  );
}
