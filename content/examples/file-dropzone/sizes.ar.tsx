"use client";

import { FileDropzone } from "@/components/okui/file-dropzone";

export default function FileDropzoneSizesExample() {
  return (
    <div className="flex w-lg max-w-full flex-col gap-6">
      <FileDropzone aria-label="صغير" size="sm" accept=".pdf" />
      <FileDropzone aria-label="افتراضي" accept=".pdf" />
      <FileDropzone aria-label="كبير" size="lg" accept=".pdf" />
      <FileDropzone aria-label="مدمج صغير" layout="compact" size="sm" accept=".pdf" />
      <FileDropzone aria-label="مدمج كبير" layout="compact" size="lg" accept=".pdf" />
    </div>
  );
}
