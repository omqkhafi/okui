"use client";

import { FileDropzone } from "@/components/okui/file-dropzone";

// Three files at most, each between 1 KB and 1 MB, and 2 MB in all. Add a few files, then one that
// is too big, one that is a program, and the same file twice: each says why it was left out.
export default function FileDropzoneLimitsExample() {
  return (
    <div className="w-lg max-w-full">
      <FileDropzone
        aria-label="ملفات صغيرة"
        accept={["image/*", ".pdf", ".txt"]}
        maxFiles={3}
        minSize={1024}
        maxSize={1024 * 1024}
        maxTotalSize={2 * 1024 * 1024}
      />
    </div>
  );
}
