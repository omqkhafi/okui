"use client";

import { FileDropzone } from "@/components/okui/file-dropzone";

// Sizes, counts and percents are written in Western digits, and `numerals` changes them to another
// system. The file sizes in the list follow.
export default function FileDropzoneNumeralsExample() {
  return (
    <div className="w-lg max-w-full">
      <FileDropzone
        aria-label="Attachments"
        numerals="arabic"
        accept={["image/*", ".pdf"]}
        maxFiles={5}
        maxSize={5 * 1024 * 1024}
      />
    </div>
  );
}
