"use client";

import { FileDropzone, type FileDropzoneUploader } from "@/components/okui/file-dropzone";

// A stand-in for a server. Each file takes a second or two, reports how much has been sent, and
// about one in three fails once, with a reason, so Retry has something to do. It stops when the
// signal aborts, which is what removing a row does.
const failedOnce = new Set<string>();

const upload: FileDropzoneUploader = (item, { onProgress, signal }) =>
  new Promise<void>((resolve, reject) => {
    const willFail = !failedOnce.has(item.id) && Math.random() < 0.35;
    let sent = 0;
    const timer = setInterval(() => {
      sent += 6 + Math.random() * 14;
      if (willFail && sent > 55) {
        clearInterval(timer);
        failedOnce.add(item.id);
        reject(new Error("Connection lost"));
        return;
      }
      onProgress(Math.min(sent, 100));
      if (sent >= 100) {
        clearInterval(timer);
        resolve();
      }
    }, 160);
    signal.addEventListener("abort", () => {
      clearInterval(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

export default function FileDropzoneUploadExample() {
  return (
    <div className="w-lg max-w-full">
      <FileDropzone
        aria-label="Launch assets"
        accept={["image/*", ".pdf", "video/*"]}
        maxFiles={6}
        maxSize={50 * 1024 * 1024}
        maxConcurrent={2}
        onUpload={upload}
      />
    </div>
  );
}
