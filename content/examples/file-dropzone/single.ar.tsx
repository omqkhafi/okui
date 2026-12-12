"use client";

import { FileDropzone } from "@/components/okui/file-dropzone";

// Without `multiple` a new file replaces the one there, and a file that is refused leaves it alone.
export default function FileDropzoneSingleExample() {
  return (
    <div className="w-lg max-w-full">
      <FileDropzone
        aria-label="السيرة الذاتية"
        multiple={false}
        accept=".pdf"
        maxSize={10 * 1024 * 1024}
        description="ملف PDF حتى 10 ميغابايت. اختيار ملف آخر يستبدله."
      />
    </div>
  );
}
