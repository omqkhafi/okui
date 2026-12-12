"use client";

import { FileDropzone } from "@/components/okui/file-dropzone";

// Drag a file over this page: an overlay covers it and takes the drop, wherever it lands. Files
// pasted anywhere on the page are taken too.
export default function FileDropzonePageExample() {
  return (
    <div className="w-lg max-w-full">
      <FileDropzone
        aria-label="المرفقات"
        layout="compact"
        fullPage
        paste="document"
        maxFiles={5}
        description="أفلت الملفات في أي مكان من الصفحة، أو الصقها."
      />
    </div>
  );
}
