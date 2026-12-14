"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { FileDropzone, type FileDropzoneApi } from "@/components/okui/file-dropzone";

// The files are yours: `value` holds them and `onValueChange` receives every change. `apiRef` opens
// the picker and clears the files from a button of your own.
export default function FileDropzoneControlledExample() {
  const [files, setFiles] = useState<File[]>([]);
  const api = useRef<FileDropzoneApi>(null);
  return (
    <div className="flex w-lg max-w-full flex-col gap-3">
      <div className="flex items-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => api.current?.open()}>
          اختيار الملفات
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={!files.length}
          onClick={() => api.current?.clear()}
        >
          مسح
        </Button>
        <span className="text-sm text-muted-foreground">{files.length} / 4</span>
      </div>
      <FileDropzone
        aria-label="الملفات"
        apiRef={api}
        value={files}
        onValueChange={setFiles}
        maxFiles={4}
        layout="compact"
      />
    </div>
  );
}
