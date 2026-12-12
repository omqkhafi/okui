"use client";

import { FileDropzone, type FileDropzoneItem } from "@/components/okui/file-dropzone";

const EARLIER: FileDropzoneItem[] = [
  { id: "a", name: "صورة-الكرسي.jpg", size: 1_843_200, status: "done" },
  {
    id: "b",
    name: "فيديو-الإطلاق.mov",
    size: 8_650_752,
    status: "error",
    error: "انقطع الاتصال",
    retryable: false,
  },
];

export default function FileDropzoneStatesExample() {
  return (
    <div className="flex w-lg max-w-full flex-col gap-6">
      <FileDropzone
        aria-label="رفوعات سابقة"
        defaultItems={EARLIER}
        accept={["image/*", "video/*"]}
      />
      <FileDropzone aria-label="غير صالح" invalid description="أضف ملفًا واحدًا على الأقل." />
      <FileDropzone aria-label="معطّل" disabled />
    </div>
  );
}
