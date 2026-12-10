"use client";

import { FileDropzone } from "@/components/okui/file-dropzone";

// Drag a file over this page: an overlay covers it and takes the drop, wherever it lands. Files
// pasted anywhere on the page are taken too.
export default function FileDropzonePageExample() {
  return (
    <div className="w-lg max-w-full">
      <FileDropzone
        aria-label="Attachments"
        layout="compact"
        fullPage
        paste="document"
        maxFiles={5}
        description="Drop files anywhere on this page, or paste them."
      />
    </div>
  );
}
