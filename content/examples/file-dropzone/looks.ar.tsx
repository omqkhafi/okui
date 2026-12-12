"use client";

import { FileDropzone } from "@/components/okui/file-dropzone";

export default function FileDropzoneLooksExample() {
  return (
    <div className="grid w-full max-w-3xl gap-4 md:grid-cols-3">
      <FileDropzone aria-label="بحافة" variant="outline" focusRing size="sm" />
      <FileDropzone aria-label="ناعم" variant="soft" focusRing size="sm" />
      <FileDropzone aria-label="بلا إطار" variant="bare" focusRing size="sm" />
    </div>
  );
}
