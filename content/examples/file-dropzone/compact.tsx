"use client";

import { FileDropzone } from "@/components/okui/file-dropzone";

export default function FileDropzoneCompactExample() {
  return (
    <div className="flex w-lg max-w-full flex-col gap-6">
      <FileDropzone
        layout="compact"
        aria-label="Profile picture"
        multiple={false}
        accept="image/*"
        maxSize={2 * 1024 * 1024}
      />
      <FileDropzone
        layout="compact"
        aria-label="Documents"
        accept={[".pdf", ".docx"]}
        maxFiles={4}
      />
    </div>
  );
}
