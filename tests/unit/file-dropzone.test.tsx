// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import { FileDropzone } from "../../registry/okui/components/file-dropzone";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import {
  acceptLabels,
  createFileValidator,
  createUploadQueue,
  describeReasons,
  extensionAgrees,
  extensionOf,
  fileKey,
  formatBytes,
  isPreviewable,
  kindOf,
  nameList,
  shortName,
  xhrUpload,
  type DropzoneItem,
  type UploadEvent,
  type Uploader,
} from "../../registry/okui/lib/file-dropzone";
import { ar, en } from "../../registry/okui/lib/messages";
import { over, rgbContrast, toRgb, type Rgb } from "./helpers/color";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const component = readFileSync(join(root, "registry/okui/components/file-dropzone.tsx"), "utf8");
const lib = readFileSync(join(root, "registry/okui/lib/file-dropzone.ts"), "utf8");
const theme = readFileSync(join(root, "registry/okui/styles/theme-neutral.css"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const file = (name: string, type = "", size = 10, lastModified = 1) =>
  new File([new Uint8Array(size)], name, { type, lastModified });

describe("file kinds and extensions", () => {
  test("the extension is the last part of the name, lowercase", () => {
    expect(extensionOf("Photo.JPG")).toBe("jpg");
    expect(extensionOf("archive.tar.gz")).toBe("gz");
    expect(extensionOf("README")).toBe("");
    expect(extensionOf(".gitignore")).toBe("");
    expect(extensionOf("name.")).toBe("");
  });

  test("the kind comes from the extension first and the type after", () => {
    expect(kindOf(file("a.png", "image/png"))).toBe("image");
    expect(kindOf(file("a.pdf", "application/pdf"))).toBe("pdf");
    expect(kindOf(file("a.xlsx", ""))).toBe("sheet");
    expect(kindOf(file("a.bin", "video/mp4"))).toBe("video");
    expect(kindOf(file("a.exe", "image/png"))).toBe("executable");
    expect(kindOf(file("a.unknown", ""))).toBe("other");
  });

  test("only pictures a browser draws, within a size, get a thumbnail", () => {
    expect(isPreviewable(file("a.png", "image/png", 1000))).toBe(true);
    expect(isPreviewable(file("a.svg", "image/svg+xml", 1000))).toBe(true);
    expect(isPreviewable(file("a.tiff", "image/tiff", 1000))).toBe(false);
    expect(isPreviewable(file("a.pdf", "application/pdf", 1000))).toBe(false);
    expect(isPreviewable(file("huge.png", "image/png", 30 * 1024 * 1024))).toBe(false);
    // A type is not enough: this "picture" is a program.
    expect(isPreviewable(file("a.exe", "image/png", 1000))).toBe(false);
  });
});

describe("the extension is checked against the type", () => {
  test("a picture called .exe is refused, however it is typed", () => {
    expect(extensionAgrees(file("photo.exe", "image/png"), "image/*")).toBe(false);
    expect(extensionAgrees(file("photo.png", "image/png"), "image/*")).toBe(true);
  });

  test("a program is never let in by a type, but an accept list can name its extension", () => {
    expect(extensionAgrees(file("setup.msi", "application/octet-stream"), "application/*")).toBe(
      false,
    );
    expect(extensionAgrees(file("setup.sh", ""), ["text/*"])).toBe(false);
    expect(
      extensionAgrees(file("setup.exe", "application/x-msdownload"), [".exe", "image/*"]),
    ).toBe(true);
  });

  test("an extension of another strict kind than the type is refused", () => {
    expect(extensionAgrees(file("clip.mp4", "image/png"), "image/*")).toBe(false);
    expect(extensionAgrees(file("doc.pdf", "image/jpeg"), "image/*")).toBe(false);
    expect(extensionAgrees(file("pack.zip", "image/png"), "image/*")).toBe(false);
  });

  test("an extension nothing is known about, or no type, or no extension, is left to accept", () => {
    expect(extensionAgrees(file("photo.jxx", "image/png"), "image/*")).toBe(true);
    expect(extensionAgrees(file("photo.png", ""), "image/*")).toBe(true);
    expect(extensionAgrees(file("image", "image/png"), "image/*")).toBe(true);
    expect(extensionAgrees(file("x.exe", "image/png"), undefined)).toBe(true);
  });

  test("a document typed as another document is harmless", () => {
    expect(extensionAgrees(file("a.docx", "text/plain"), "text/*")).toBe(true);
    expect(extensionAgrees(file("a.csv", "text/plain"), "text/*")).toBe(true);
  });
});

describe("the validator of the zone", () => {
  const make = (
    overrides: Partial<
      Parameters<typeof createFileValidator>[0] extends () => infer C ? C : never
    > = {},
    held: File[] = [],
  ) =>
    createFileValidator(() => ({
      multiple: true,
      allowDuplicates: false,
      current: () => held,
      ...overrides,
    }));

  test("a file that is already held is a duplicate, by name, size and last change", () => {
    const held = [file("a.png", "image/png", 10, 5)];
    const check = make({}, held);
    expect(check(file("a.png", "image/png", 10, 5), { accepted: [] })).toBe("duplicate");
    expect(check(file("a.png", "image/png", 10, 6), { accepted: [] })).toBeNull();
    expect(check(file("a.png", "image/png", 11, 5), { accepted: [] })).toBeNull();
    expect(fileKey(held[0]!)).toBe(fileKey(file("a.png", "", 10, 5)));
  });

  test("two copies in one drop: the second is the duplicate", () => {
    const first = file("a.png", "image/png");
    const check = make();
    expect(check(first, { accepted: [] })).toBeNull();
    expect(check(file("a.png", "image/png"), { accepted: [first] })).toBe("duplicate");
  });

  test("allowDuplicates lets the same file in again", () => {
    const check = make({ allowDuplicates: true }, [file("a.png", "image/png")]);
    expect(check(file("a.png", "image/png"), { accepted: [] })).toBeNull();
  });

  test("without multiple a new file replaces the held one, so it is not its duplicate", () => {
    const check = make({ multiple: false }, [file("a.png", "image/png")]);
    expect(check(file("a.png", "image/png"), { accepted: [] })).toBeNull();
  });

  test("the total counts what is held, what came before in the drop and the file itself", () => {
    const check = make({ maxTotalSize: 100 }, [file("a.bin", "", 40)]);
    expect(check(file("b.bin", "", 50), { accepted: [] })).toBeNull();
    expect(check(file("b.bin", "", 61), { accepted: [] })).toBe("total-too-large");
    expect(check(file("c.bin", "", 30), { accepted: [file("b.bin", "", 40)] })).toBe(
      "total-too-large",
    );
  });

  test("without multiple the held file does not count in the total", () => {
    const check = make({ multiple: false, maxTotalSize: 100 }, [file("a.bin", "", 90)]);
    expect(check(file("b.bin", "", 80), { accepted: [] })).toBeNull();
  });

  test("the type check comes first, and a reason of the project's own comes last", () => {
    const check = make({
      accept: "image/*",
      custom: (candidate) => (candidate.name.startsWith("x") ? "no-x" : null),
    });
    expect(check(file("photo.exe", "image/png"), { accepted: [] })).toBe("file-type");
    expect(check(file("x.png", "image/png"), { accepted: [] })).toBe("no-x");
    expect(check(file("y.png", "image/png"), { accepted: [] })).toBeNull();
  });
});

describe("sizes", () => {
  const f = (bytes: number, numerals?: Parameters<typeof formatBytes>[3]) =>
    formatBytes(bytes, "en", en.fileDropzone.units, numerals);

  test("a size has one decimal under 10 and none above, in 1024 steps", () => {
    expect(f(0)).toBe("0 B");
    expect(f(512)).toBe("512 B");
    expect(f(1023)).toBe("1023 B");
    expect(f(1024)).toBe("1 KB");
    expect(f(1536)).toBe("1.5 KB");
    expect(f(2.4 * 1024 * 1024)).toBe("2.4 MB");
    expect(f(12.7 * 1024 * 1024)).toBe("13 MB");
    expect(f(3 * 1024 ** 3)).toBe("3 GB");
    expect(f(5 * 1024 ** 4)).toBe("5 TB");
  });

  test("a size that rounds to the next step moves up to it", () => {
    expect(f(1024 * 1024 - 10)).toBe("1 MB");
  });

  test("bad input is zero, and a size never goes negative", () => {
    expect(f(-5)).toBe("0 B");
    expect(f(Number.NaN)).toBe("0 B");
  });

  test("the unit is in the language, and digits are Western unless asked", () => {
    expect(formatBytes(2.4 * 1024 * 1024, "ar", ar.fileDropzone.units)).toBe("2.4 ميغابايت");
    expect(formatBytes(2.4 * 1024 * 1024, "ar", ar.fileDropzone.units, "arabic")).toBe(
      "٢٫٤ ميغابايت",
    );
    expect(f(1536, "persian")).toBe("۱.۵ KB");
  });
});

describe("what a zone takes, in words", () => {
  const words = (accept: Parameters<typeof acceptLabels>[0], messages = en.fileDropzone) =>
    acceptLabels(accept, messages);

  test("extensions are upper case, ranges are named, MIME types by their name", () => {
    expect(words(".pdf, .docx")).toEqual(["PDF", "DOCX"]);
    expect(words(["image/*", "video/*", "audio/*", "text/*"])).toEqual([
      "images",
      "video",
      "audio",
      "text",
    ]);
    expect(words(["application/pdf", "image/png", "image/svg+xml", "image/jpeg"])).toEqual([
      "PDF",
      "PNG",
      "SVG",
      "JPG",
    ]);
  });

  test("anything says nothing, and a long list is cut", () => {
    expect(words(undefined)).toEqual([]);
    expect(words("*/*")).toEqual([]);
    expect(words([".a", ".b", ".c", ".d", ".e", ".f", ".g"])).toEqual([
      "A",
      "B",
      "C",
      "D",
      "E",
      "…",
    ]);
  });

  test("the words follow the language", () => {
    expect(words("image/*", ar.fileDropzone)).toEqual(["صور"]);
    expect(ar.fileDropzone.join(["صور", "PDF"])).toBe("صور وPDF");
    expect(en.fileDropzone.join(["images", "PDF", "video"])).toBe("images, PDF, and video");
  });

  test("a name is cut in the middle of nothing: the head and the extension stay", () => {
    expect(shortName("short.png")).toBe("short.png");
    const cut = shortName("a-very-long-quarterly-report-final-v2.pdf", 20);
    expect(cut.endsWith("….pdf")).toBe(true);
    expect([...cut].length).toBeLessThanOrEqual(20);
  });

  test("names in a sentence: two by name, otherwise the first and how many more", () => {
    expect(nameList(["a.png"], en.fileDropzone)).toBe("a.png");
    expect(nameList(["a.png", "b.png"], en.fileDropzone)).toBe("a.png and b.png");
    expect(nameList(["a.png", "b.png", "c.png", "d.png"], en.fileDropzone)).toBe(
      "a.png and 3 more",
    );
    expect(nameList(["a.png", "b.png", "c.png"], ar.fileDropzone)).toBe("a.png و2 أخرى");
  });
});

describe("the reasons a file was left out", () => {
  const limits = {
    maxSize: 2 * 1024 * 1024,
    minSize: 2048,
    maxFiles: 3,
    maxTotalSize: 5 * 1024 * 1024,
    multiple: true,
  };
  const say = (reasons: string[], messages = en.fileDropzone, size = "en" as "en" | "ar") =>
    describeReasons(reasons, limits, messages, (bytes) => formatBytes(bytes, size, messages.units));

  test("each built-in reason has words with the limit in them", () => {
    expect(say(["file-type"])).toBe("This type of file isn't allowed");
    expect(say(["file-too-large"])).toBe("Larger than 2 MB");
    expect(say(["file-too-small"])).toBe("Smaller than 2 KB");
    expect(say(["too-many-files"])).toBe("Only 3 files allowed");
    expect(say(["duplicate"])).toBe("Already added");
    expect(say(["total-too-large"])).toBe("The total would go over 5 MB");
  });

  test("several reasons are one sentence, once each, and a reason of the project's own is shown as written", () => {
    expect(say(["file-type", "file-too-large", "file-type"])).toBe(
      "This type of file isn't allowed and Larger than 2 MB",
    );
    expect(say(["file-type", "name-taken"])).toContain("name-taken");
  });

  test("without multiple, more than one file means only one is allowed", () => {
    expect(
      describeReasons(
        ["too-many-files"],
        { multiple: false, maxFiles: 9 },
        en.fileDropzone,
        String,
      ),
    ).toBe("Only 1 file allowed");
  });

  test("in Arabic the count has its own form: one, two, three to ten, eleven and more", () => {
    const many = (n: number) =>
      describeReasons(["too-many-files"], { multiple: true, maxFiles: n }, ar.fileDropzone, String);
    expect(many(1)).toBe("يُسمح بملف واحد فقط");
    expect(many(2)).toBe("يُسمح بملفين فقط");
    expect(many(3)).toBe("يُسمح بـ 3 ملفات فقط");
    expect(many(10)).toBe("يُسمح بـ 10 ملفات فقط");
    expect(many(11)).toBe("يُسمح بـ 11 ملفًا فقط");
    expect(say(["file-too-large"], ar.fileDropzone, "ar")).toBe("أكبر من 2 ميغابايت");
  });

  test("every text exists in both languages", () => {
    const keys = (value: object): string[] =>
      Object.entries(value).flatMap(([key, inner]) =>
        typeof inner === "object" && inner !== null ? keys(inner).map((k) => `${key}.${k}`) : [key],
      );
    expect(keys(ar.fileDropzone).sort()).toEqual(keys(en.fileDropzone).sort());
    expect(en.fileDropzone.announce.allUploaded(1)).toBe("File uploaded.");
    expect(en.fileDropzone.announce.allUploaded(4)).toBe("All 4 files uploaded.");
    expect(ar.fileDropzone.announce.allUploaded(2)).toBe("تم رفع ملفان.");
    expect(ar.fileDropzone.announce.someFailed(3, 1)).toBe("تم رفع 3 ملفات وفشل رفع ملف واحد.");
    expect(ar.fileDropzone.title).toMatch(/\p{Script=Arabic}/u);
    expect(en.fileDropzone.title).not.toMatch(/\p{Script=Arabic}/u);
  });
});

// ----- The upload queue -----

type Job = {
  item: DropzoneItem & { file: File };
  progress: (percent: number) => void;
  signal: AbortSignal;
  resolve: () => void;
  reject: (reason: unknown) => void;
};

function harness(options: { max?: number; auto?: boolean } = {}) {
  const jobs: Job[] = [];
  const events: UploadEvent[] = [];
  const upload: Uploader = (item, { onProgress, signal }) =>
    new Promise<void>((resolve, reject) => {
      jobs.push({ item, progress: onProgress, signal, resolve, reject });
    });
  const queue = createUploadQueue({
    upload: () => upload,
    maxConcurrent: () => options.max ?? 2,
    autoStart: () => options.auto ?? true,
    emit: (event) => events.push(event),
  });
  const rows = () => queue.getSnapshot();
  const statuses = () => rows().map((row) => row.status);
  const settle = () => new Promise((done) => setTimeout(done, 0));
  return { queue, jobs, events, rows, statuses, settle };
}

describe("the upload queue", () => {
  test("starts files up to the limit, in order, and the rest wait as pending", () => {
    const { queue, jobs, statuses } = harness({ max: 2 });
    const files = [file("a"), file("b"), file("c")];
    queue.sync(files);
    expect(statuses()).toEqual(["uploading", "uploading", "pending"]);
    expect(jobs.map((job) => job.item.name)).toEqual(["a", "b"]);
  });

  test("a finished file frees its place for the next one", async () => {
    const { queue, jobs, statuses, settle } = harness({ max: 1 });
    queue.sync([file("a"), file("b")]);
    expect(statuses()).toEqual(["uploading", "pending"]);
    jobs[0]!.resolve();
    await settle();
    expect(statuses()).toEqual(["done", "uploading"]);
    expect(jobs).toHaveLength(2);
  });

  test("progress is rounded, clamped to 0..100 and ignores what is not a number", () => {
    const { queue, jobs, rows } = harness();
    queue.sync([file("a")]);
    jobs[0]!.progress(41.6);
    expect(rows()[0]!.progress).toBe(42);
    jobs[0]!.progress(250);
    expect(rows()[0]!.progress).toBe(100);
    jobs[0]!.progress(-4);
    expect(rows()[0]!.progress).toBe(0);
    jobs[0]!.progress(Number.NaN);
    expect(rows()[0]!.progress).toBe(0);
  });

  test("a success is done at 100, and the queue says it went quiet", async () => {
    const { queue, jobs, rows, events, settle } = harness();
    queue.sync([file("a"), file("b")]);
    jobs[0]!.resolve();
    jobs[1]!.resolve();
    await settle();
    expect(rows().map((row) => [row.status, row.progress])).toEqual([
      ["done", 100],
      ["done", 100],
    ]);
    expect(events).toHaveLength(1);
    expect(events[0]!.done.map((row) => row.name)).toEqual(["a", "b"]);
    expect(events[0]!.failed).toEqual([]);
  });

  test("a failure keeps the row with the message of the error, and does not stop the others", async () => {
    const { queue, jobs, rows, events, settle } = harness();
    queue.sync([file("a"), file("b")]);
    jobs[0]!.reject(new Error("Connection lost"));
    jobs[1]!.resolve();
    await settle();
    expect(rows().map((row) => [row.status, row.error])).toEqual([
      ["error", "Connection lost"],
      ["done", undefined],
    ]);
    expect(events[0]!.failed.map((row) => row.name)).toEqual(["a"]);
  });

  test("a failure with no words, or one that is not an Error, still fails the row", async () => {
    const { queue, jobs, rows, settle } = harness({ max: 3 });
    queue.sync([file("a"), file("b"), file("c")]);
    expect(jobs).toHaveLength(3);
    jobs[0]!.reject(new Error(""));
    jobs[1]!.reject("plain text");
    jobs[2]!.reject({ status: 500 });
    await settle();
    expect(rows().map((row) => row.error)).toEqual([undefined, "plain text", undefined]);
    expect(rows().every((row) => row.status === "error")).toBe(true);
  });

  test("an upload that throws before it returns a promise fails the row", async () => {
    const queue = createUploadQueue({
      upload: () => () => {
        throw new Error("no network");
      },
      maxConcurrent: () => 1,
      autoStart: () => true,
    });
    queue.sync([file("a")]);
    await new Promise((done) => setTimeout(done, 0));
    expect(queue.getSnapshot()[0]).toMatchObject({ status: "error", error: "no network" });
  });

  test("retry sends a failed file again from the start, and only a failed one", async () => {
    const { queue, jobs, rows, settle } = harness();
    const [a, b] = [file("a"), file("b")];
    queue.sync([a, b]);
    jobs[0]!.progress(70);
    jobs[0]!.reject(new Error("x"));
    await settle();
    queue.retry(b);
    expect(jobs).toHaveLength(2);
    queue.retry(a);
    expect(jobs).toHaveLength(3);
    expect(rows()[0]).toMatchObject({ status: "uploading", progress: 0, error: undefined });
    jobs[2]!.resolve();
    await settle();
    expect(rows()[0]!.status).toBe("done");
  });

  test("removing a file aborts its upload, and what it reports after that changes nothing", async () => {
    const { queue, jobs, rows, settle } = harness();
    const [a, b] = [file("a"), file("b")];
    queue.sync([a, b]);
    queue.sync([b]);
    expect(jobs[0]!.signal.aborted).toBe(true);
    expect(jobs[1]!.signal.aborted).toBe(false);
    expect(rows().map((row) => row.name)).toEqual(["b"]);
    jobs[0]!.progress(50);
    jobs[0]!.reject(new Error("aborted"));
    await settle();
    expect(rows().map((row) => [row.name, row.status])).toEqual([["b", "uploading"]]);
  });

  test("an aborted file that then resolves is not marked done", async () => {
    const { queue, jobs, rows, events, settle } = harness();
    const a = file("a");
    queue.sync([a]);
    queue.sync([]);
    jobs[0]!.resolve();
    await settle();
    expect(rows()).toEqual([]);
    expect(events).toEqual([]);
  });

  test("a queue that does not start by itself waits for start()", () => {
    const { queue, jobs, statuses } = harness({ auto: false });
    queue.sync([file("a"), file("b")]);
    expect(statuses()).toEqual(["pending", "pending"]);
    expect(jobs).toHaveLength(0);
    queue.start();
    expect(statuses()).toEqual(["uploading", "uploading"]);
    queue.sync([...queue.getSnapshot().map((row) => row.file!), file("c")]);
    expect(queue.getSnapshot().at(-1)!.status).toBe("pending");
  });

  test("rows keep the order of the files, and the ids are stable", () => {
    const { queue, rows } = harness({ max: 9 });
    const [a, b, c] = [file("a"), file("b"), file("c")];
    queue.sync([a, b, c]);
    const ids = rows().map((row) => row.id);
    queue.sync([c, a]);
    expect(rows().map((row) => row.name)).toEqual(["c", "a"]);
    expect(rows().map((row) => row.id)).toEqual([ids[2]!, ids[0]!]);
  });

  test("clear aborts everything, and the snapshot changes only when something did", () => {
    const { queue, jobs, rows } = harness();
    queue.sync([file("a")]);
    const before = rows();
    queue.sync([...before.map((row) => row.file!)]);
    expect(rows()).toBe(before);
    queue.clear();
    expect(jobs[0]!.signal.aborted).toBe(true);
    expect(rows()).toEqual([]);
    const empty = rows();
    queue.clear();
    expect(rows()).toBe(empty);
  });

  test("subscribers hear every change and can leave", () => {
    const { queue } = harness();
    let heard = 0;
    const leave = queue.subscribe(() => (heard += 1));
    queue.sync([file("a")]);
    expect(heard).toBeGreaterThan(0);
    const after = heard;
    leave();
    queue.sync([]);
    expect(heard).toBe(after);
  });
});

describe("xhrUpload", () => {
  class FakeRequest {
    static last: FakeRequest;
    upload: {
      onprogress?: (event: { lengthComputable: boolean; loaded: number; total: number }) => void;
    } = {};
    onload?: () => void;
    onerror?: () => void;
    ontimeout?: () => void;
    onabort?: () => void;
    status = 0;
    responseText = "";
    withCredentials = false;
    headers: Record<string, string> = {};
    opened: [string, string] | undefined;
    sent: FormData | undefined;
    aborted = false;
    constructor() {
      FakeRequest.last = this;
    }
    open(method: string, url: string) {
      this.opened = [method, url];
    }
    setRequestHeader(name: string, value: string) {
      this.headers[name] = value;
    }
    send(body: FormData) {
      this.sent = body;
    }
    abort() {
      this.aborted = true;
      this.onabort?.();
    }
  }

  const run = async (test: () => Promise<void>) => {
    const original = globalThis.XMLHttpRequest;
    globalThis.XMLHttpRequest = FakeRequest as unknown as typeof XMLHttpRequest;
    try {
      await test();
    } finally {
      globalThis.XMLHttpRequest = original;
    }
  };

  test("sends the file as multipart with the fields first, and reports progress and the body", () =>
    run(async () => {
      const percents: number[] = [];
      const controller = new AbortController();
      const promise = xhrUpload("/api/up", file("a.png", "image/png", 4), {
        onProgress: (percent) => percents.push(percent),
        signal: controller.signal,
        fields: { folder: "x" },
        headers: { "X-Test": "1" },
        withCredentials: true,
      });
      const request = FakeRequest.last;
      expect(request.opened).toEqual(["POST", "/api/up"]);
      expect(request.headers).toEqual({ "X-Test": "1" });
      expect(request.withCredentials).toBe(true);
      expect([...request.sent!.keys()]).toEqual(["folder", "file"]);
      expect((request.sent!.get("file") as File).name).toBe("a.png");
      request.upload.onprogress?.({ lengthComputable: true, loaded: 1, total: 4 });
      request.upload.onprogress?.({ lengthComputable: false, loaded: 0, total: 0 });
      request.status = 201;
      request.responseText = "ok";
      request.onload?.();
      expect(await promise).toBe("ok");
      expect(percents).toEqual([25, 100]);
    }));

  test("a status outside 2xx and a network error reject with a status and no text", () =>
    run(async () => {
      const signal = new AbortController().signal;
      const bad = xhrUpload("/x", file("a"), { onProgress() {}, signal });
      FakeRequest.last.status = 413;
      FakeRequest.last.onload?.();
      await expect(bad).rejects.toMatchObject({ status: 413, message: "" });
      const down = xhrUpload("/x", file("a"), { onProgress() {}, signal });
      FakeRequest.last.onerror?.();
      await expect(down).rejects.toMatchObject({ status: 0, message: "" });
    }));

  test("the signal aborts the request, and a signal that is aborted already never sends", () =>
    run(async () => {
      const controller = new AbortController();
      const promise = xhrUpload("/x", file("a"), { onProgress() {}, signal: controller.signal });
      const request = FakeRequest.last;
      controller.abort();
      expect(request.aborted).toBe(true);
      await expect(promise).rejects.toMatchObject({ name: "AbortError" });
      const late = new AbortController();
      late.abort();
      const never = xhrUpload("/x", file("a"), { onProgress() {}, signal: late.signal });
      expect(FakeRequest.last.sent).toBeUndefined();
      await expect(never).rejects.toMatchObject({ name: "AbortError" });
    }));
});

// ----- The component on the server -----

const slot = (html: string, name: string) =>
  new RegExp(`<[a-z0-9]+[^>]*data-slot="${name}"[^>]*>`).exec(html)?.[0];

describe("FileDropzone on the server", () => {
  test("the zone is one real button inside a drop zone, described by the line about the limits", () => {
    const html = server(
      <FileDropzone
        aria-label="Files"
        accept={["image/*", ".pdf"]}
        maxSize={5 * 1024 * 1024}
        maxFiles={3}
      />,
    );
    const trigger = slot(html, "file-input-trigger")!;
    expect(trigger.startsWith("<button")).toBe(true);
    // The zone's name follows the visible words, so the trigger can be asked for by either.
    expect(trigger).not.toContain("aria-label=");
    expect(html).toMatch(/<span class="sr-only">, (<!-- -->)?Files<\/span>/);
    const hint = /<p id="([^"]+)"[^>]*>([^<]*)<\/p>/.exec(html)!;
    expect(trigger).toContain(`aria-describedby="${hint[1]}"`);
    expect(hint[2]).toBe("Accepts images and PDF · Up to 5 MB each · Up to 3 files");
    expect(html).toContain(en.fileDropzone.title);
    expect(slot(html, "file-input-dropzone")).toContain('data-layout="full"');
    expect(html).not.toContain('role="alert"');
  });

  test("the native input is there, named, hidden from keyboards, and carries accept and multiple", () => {
    const html = server(<FileDropzone aria-label="Files" name="docs" accept=".pdf" required />);
    const input = /<input[^>]*type="file"[^>]*>/.exec(html)![0];
    expect(input).toContain('name="docs"');
    expect(input).toContain('accept=".pdf"');
    expect(input).toContain("multiple");
    expect(input).toContain("required");
    expect(input).toContain('tabindex="-1"');
  });

  test("without multiple the prompt names one file, and the input takes one", () => {
    const html = server(<FileDropzone aria-label="Files" multiple={false} />);
    expect(html).toContain(en.fileDropzone.titleOne);
    expect(/<input[^>]*type="file"[^>]*>/.exec(html)![0]).not.toContain("multiple");
  });

  test("on an Arabic page the words and the limits are Arabic", () => {
    const html = server(
      <MessagesProvider lang="ar">
        <FileDropzone aria-label="ملفات" accept="image/*" maxSize={2 * 1024 * 1024} />
      </MessagesProvider>,
    );
    expect(html).toContain(ar.fileDropzone.title);
    expect(html).toContain("المقبول: صور");
    expect(html).toContain("حتى 2 ميغابايت للملف");
  });

  test("numerals change the digits of the line about the limits", () => {
    const html = server(
      <MessagesProvider lang="ar">
        <FileDropzone aria-label="ملفات" maxFiles={4} numerals="arabic" />
      </MessagesProvider>,
    );
    expect(html).toContain("حتى ٤ ملفات");
  });

  test("a description replaces the line, and none at all leaves no line", () => {
    const own = server(<FileDropzone aria-label="x" description="Only invoices" accept=".pdf" />);
    expect(own).toContain("Only invoices");
    expect(own).not.toContain("Accepts");
    const bare = server(<FileDropzone aria-label="x" />);
    expect(bare).not.toContain("aria-describedby");
  });

  test("the compact bar has a button of the Button component and says when no file is chosen", () => {
    const html = server(<FileDropzone aria-label="x" layout="compact" multiple={false} />);
    expect(slot(html, "file-input-dropzone")).toContain('data-layout="compact"');
    expect(html).toContain(en.fileDropzone.chooseFile);
    expect(html).toContain(en.fileDropzone.noFile);
    expect(
      /<button[^>]*data-dz-trigger[^>]*data-slot="button"|<button[^>]*data-slot="button"[^>]*data-dz-trigger/.test(
        html,
      ),
    ).toBe(true);
  });

  test("files given at first are rows, with a remove button named for them and a list name", () => {
    const html = server(
      <FileDropzone aria-label="x" defaultValue={[file("report.pdf", "application/pdf", 2048)]} />,
    );
    expect(html).toContain("report.pdf");
    expect(html).toContain("2 KB");
    expect(html).toContain('aria-label="Remove report.pdf"');
    expect(html).toContain(`aria-label="${en.fileDropzone.listLabel}"`);
    expect(slot(html, "file-input-dropzone")).toContain("data-filled");
    expect(html).toContain("<bdi");
  });

  test("a file name is text, never markup", () => {
    const html = server(
      <FileDropzone
        aria-label="x"
        defaultValue={[file('<img src=x onerror="alert(1)">.png', "image/png")]}
      />,
    );
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;img src=x");
  });

  test("earlier uploads show their status, and a failed one its reason", () => {
    const html = server(
      <FileDropzone
        aria-label="x"
        defaultItems={[
          { id: "1", name: "a.jpg", size: 1_843_200, status: "done" },
          {
            id: "2",
            name: "b.mov",
            size: 8_650_752,
            status: "error",
            error: "Connection lost",
            retryable: false,
          },
        ]}
      />,
    );
    expect(html).toContain("1.8 MB");
    expect(html).toContain(en.fileDropzone.status.done);
    expect(html).toContain("Failed: Connection lost");
    expect(html).not.toContain(`>${en.fileDropzone.retry}<`);
  });

  test("invalid sets the marks a Field would, and disabled leaves the zone out of use", () => {
    const html = server(<FileDropzone aria-label="x" invalid disabled />);
    const zone = slot(html, "file-input-dropzone")!;
    expect(zone).toContain("data-invalid");
    expect(slot(html, "file-input-trigger")).toContain('aria-invalid="true"');
    expect(zone).toContain("data-disabled");
    expect(slot(html, "file-input-trigger")).toContain("disabled");
  });

  test("a polite status region is always there for the result of uploads", () => {
    const html = server(<FileDropzone aria-label="x" />);
    expect(html).toMatch(
      /role="status"[^>]*aria-live="polite"|aria-live="polite"[^>]*role="status"/,
    );
  });

  test("the page-wide overlay is drawn in the body after mount, so not on the server", () => {
    const html = server(<FileDropzone aria-label="x" fullPage />);
    expect(html).not.toContain("file-dropzone-overlay");
  });

  test("the two looks and the halo are classes, and a look follows the focus mark", () => {
    const quiet = server(<FileDropzone aria-label="x" />);
    expect(quiet).toContain("border-dashed");
    expect(quiet).toContain("has-[[data-dz-trigger]:focus-visible]:border-solid");
    expect(quiet).not.toContain("outline-(length:--ok-ring-width)");
    expect(server(<FileDropzone aria-label="x" focusRing />)).toContain(
      "outline-(length:--ok-ring-width)",
    );
    expect(server(<FileDropzone aria-label="x" variant="soft" />)).toContain("bg-muted");
  });
});

describe("FileDropzone source", () => {
  test("every file starts with the license line and has no physical direction", () => {
    for (const [name, text] of [
      ["file-dropzone.tsx", component],
      ["file-dropzone.ts", lib],
    ] as const) {
      expect(text.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
      expect(findPhysical(text, name)).toEqual([]);
      expect(text).not.toMatch(/\b(left|right)\b/i);
    }
  });

  test("every radius is a token of the theme, and a nested one is the outer one less the space", () => {
    const radii = component.match(/rounded[\w-]*(\([^)\s]*\)|\[[^\]\s]*\])?/g) ?? [];
    for (const radius of new Set(radii)) {
      expect(radius).toMatch(/--ok-radius-|^rounded-inner$/);
    }
    // The nested radius is the outer one less the space, from the shared utility.
    expect(component).toContain("[--ok-radius-outer:var(--ok-radius-control)]");
  });

  test("colors come from the theme, and class names are written out, not built", () => {
    expect(component).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(component).not.toMatch(/\b(rgb|hsl|oklch)\(/);
    expect(component).not.toMatch(
      /\b(bg|text|border)-(red|green|blue|amber|yellow|orange|gray|slate|zinc)-/,
    );
    expect(component).not.toMatch(/(?:bg|text|border|col|row|size|mt|mb|p|m)-\$\{/);
  });

  test("the text comes from the messages table, not from the component", () => {
    for (const text of [
      ...Object.values(en.fileDropzone).filter((value) => typeof value === "string"),
      ...Object.values(en.fileDropzone.reasons).filter((value) => typeof value === "string"),
    ] as string[]) {
      if (text.length < 8) continue;
      expect(component).not.toContain(`"${text}"`);
    }
  });

  test("it imports only what the registry allows, and icons only from the free pack", () => {
    const allowed =
      /^(react|react-dom|@ui-sdk\/react\/(file-input|progress)|@\/lib\/utils|@\/lib\/okui\/(digits|messages|file-dropzone)|@\/(lib|components|hooks)\/okui\/[a-z-]+|@\/lib\/okui\/icons\/[a-z0-9-]+)$/;
    for (const text of [component, lib]) {
      for (const match of text.matchAll(/from "([^"]+)"/g)) expect(match[1]).toMatch(allowed);
    }
    expect(component).not.toMatch(/dangerouslySetInnerHTML|innerHTML|eval\(|new Function/);
  });

  test("it never opens a file's content", () => {
    for (const text of [component, lib]) {
      expect(text).not.toMatch(/FileReader|\.text\(\)|\.arrayBuffer\(\)|readAsText|readAsDataURL/);
    }
  });

  test("object URLs are released", () => {
    expect(component).toContain("URL.createObjectURL");
    expect(component).toContain("URL.revokeObjectURL");
  });
});

// The text, the edge and the focus mark in every state, from the generated theme. A fill that is a
// share of a token over the page is blended in sRGB, as the browser does.
function tokens(block: string) {
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(oklch\([^)]+\));/g)].map((match) => [match[1]!, match[2]!]),
  );
}
const light = tokens(/:root\s*\{([^}]*)\}/.exec(theme)![1]!);
const dark = tokens(/\.dark\s*\{([^}]*)\}/.exec(theme)![1]!);

describe("FileDropzone contrast, in light and dark", () => {
  test("the shares the test mixes are the ones the classes use", () => {
    for (const share of [
      "bg-foreground/10",
      "data-drag-reject:bg-destructive/10",
      "[--ok-edge:var(--border-strong,var(--border))]",
    ]) {
      expect(component).toContain(share);
    }
  });

  for (const [name, t] of [
    ["light", light],
    ["dark", dark],
  ] as const) {
    const page = toRgb(t["background"]!);
    const fill = (token: string, share: number): Rgb => over(toRgb(t[token]!), page, share);
    const surfaces = {
      page,
      soft: fill("foreground", 0.08),
      softHover: fill("foreground", 0.12),
      accept: fill("foreground", 0.1),
      reject: fill("destructive", 0.1),
    };

    test(`${name}: the prompt is 4.5:1 and the line of limits 4.5:1 on every fill`, () => {
      for (const surface of Object.values(surfaces)) {
        expect(rgbContrast(toRgb(t["foreground"]!), surface)).toBeGreaterThanOrEqual(4.5);
        expect(rgbContrast(toRgb(t["muted-foreground"]!), surface)).toBeGreaterThanOrEqual(4.5);
      }
    });

    test(`${name}: the refused prompt, in the destructive color, is 4.5:1 on its fill`, () => {
      expect(rgbContrast(toRgb(t["destructive"]!), surfaces.reject)).toBeGreaterThanOrEqual(4.5);
      expect(rgbContrast(toRgb(t["destructive"]!), page)).toBeGreaterThanOrEqual(4.5);
    });

    test(`${name}: the edges are 3:1 against the page: rest, accept, refuse, invalid and focus`, () => {
      expect(rgbContrast(toRgb(t["border-strong"]!), page)).toBeGreaterThanOrEqual(3);
      expect(rgbContrast(toRgb(t["foreground"]!), page)).toBeGreaterThanOrEqual(3);
      expect(rgbContrast(toRgb(t["destructive"]!), page)).toBeGreaterThanOrEqual(3);
      expect(rgbContrast(toRgb(t["ring"]!), page)).toBeGreaterThanOrEqual(3);
    });

    test(`${name}: the icon and the done mark are 3:1 on their box`, () => {
      const box = fill("foreground", 0.08);
      expect(rgbContrast(toRgb(t["muted-foreground"]!), box)).toBeGreaterThanOrEqual(3);
      expect(rgbContrast(toRgb(t["success"]!), page)).toBeGreaterThanOrEqual(3);
    });
  }
});
