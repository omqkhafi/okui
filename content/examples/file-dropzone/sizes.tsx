"use client";

import { FileDropzone } from "@/components/okui/file-dropzone";

export default function FileDropzoneSizesExample() {
  return (
    <div className="flex w-lg max-w-full flex-col gap-6">
      <FileDropzone aria-label="Small" size="sm" accept=".pdf" />
      <FileDropzone aria-label="Default" accept=".pdf" />
      <FileDropzone aria-label="Large" size="lg" accept=".pdf" />
      <FileDropzone aria-label="Compact small" layout="compact" size="sm" accept=".pdf" />
      <FileDropzone aria-label="Compact large" layout="compact" size="lg" accept=".pdf" />
    </div>
  );
}
