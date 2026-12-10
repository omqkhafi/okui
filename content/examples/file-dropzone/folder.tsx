"use client";

import { FileDropzone } from "@/components/okui/file-dropzone";

// `directory` picks a whole folder, and a folder dropped on the zone is read too. Each row shows
// the path of the file inside the folder.
export default function FileDropzoneFolderExample() {
  return (
    <div className="w-lg max-w-full">
      <FileDropzone aria-label="Project folder" directory maxFiles={200} />
    </div>
  );
}
