"use client";

import { FileDropzone, type FileDropzoneItem } from "@/components/okui/file-dropzone";

const EARLIER: FileDropzoneItem[] = [
  { id: "a", name: "lounge-chair-hero.jpg", size: 1_843_200, status: "done" },
  {
    id: "b",
    name: "launch-video.mov",
    size: 8_650_752,
    status: "error",
    error: "Connection lost",
    retryable: false,
  },
];

export default function FileDropzoneStatesExample() {
  return (
    <div className="flex w-lg max-w-full flex-col gap-6">
      <FileDropzone
        aria-label="Earlier uploads"
        defaultItems={EARLIER}
        accept={["image/*", "video/*"]}
      />
      <FileDropzone aria-label="Invalid" invalid description="Add at least one file." />
      <FileDropzone aria-label="Disabled" disabled />
    </div>
  );
}
