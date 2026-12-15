// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Attachment, AttachmentFile, Attachments } from "../../registry/okui/components/attachment";
import {
  attachmentKind,
  attachmentLabel,
  extensionOf,
  formatFileSize,
} from "../../registry/okui/lib/attachment";
import { ar, en } from "../../registry/okui/lib/messages";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("attachmentKind", () => {
  test("trusts the media type first", () => {
    expect(attachmentKind("x.bin", "image/png")).toBe("image");
    expect(attachmentKind("x", "audio/mpeg")).toBe("audio");
    expect(attachmentKind("x", "video/mp4")).toBe("video");
    expect(attachmentKind("x", "application/pdf")).toBe("pdf");
    expect(attachmentKind("notes", "text/plain")).toBe("text");
  });
  test("then the extension, in any case", () => {
    expect(attachmentKind("Report.PDF")).toBe("pdf");
    expect(attachmentKind("budget.xlsx")).toBe("sheet");
    expect(attachmentKind("deck.pptx")).toBe("slides");
    expect(attachmentKind("a.tar.gz")).toBe("archive");
    expect(attachmentKind("main.rs")).toBe("code");
    expect(attachmentKind("تقرير.docx")).toBe("document");
  });
  test("an unknown file is a file, and a dotfile has no extension", () => {
    expect(attachmentKind("thing.weird")).toBe("file");
    expect(attachmentKind("noextension")).toBe("file");
    expect(extensionOf(".env")).toBe("");
    expect(extensionOf("dir/sub/file.TXT")).toBe("txt");
    expect(extensionOf("C:\\a\\b.csv")).toBe("csv");
  });
  test("the label is the extension in capitals", () => {
    expect(attachmentLabel("a.pdf")).toBe("PDF");
    expect(attachmentLabel("a")).toBe("");
  });
});

describe("formatFileSize", () => {
  test("uses the unit that fits, 1000 apart", () => {
    expect(formatFileSize(0)).toBe("0 byte");
    expect(formatFileSize(999)).toBe("999 byte");
    expect(formatFileSize(1000)).toBe("1 kB");
    expect(formatFileSize(2400000)).toBe("2.4 MB");
    expect(formatFileSize(412000000)).toBe("412 MB");
    expect(formatFileSize(3_100_000_000)).toBe("3.1 GB");
  });
  test("is written with Western digits in Arabic too", () => {
    expect(formatFileSize(2400000, "ar")).toMatch(/^2\.4/);
    expect(formatFileSize(2400000, "ar")).not.toMatch(/[\u0660-\u0669]/);
  });
  test("a bad size is nothing", () => {
    expect(formatFileSize(-1)).toBe("");
    expect(formatFileSize(Number.NaN)).toBe("");
    expect(formatFileSize(Number.POSITIVE_INFINITY)).toBe("");
  });
});

describe("Attachments", () => {
  test("is a named list that says how many", () => {
    const out = html(
      <Attachments>
        <Attachment name="a.pdf" />
        <Attachment name="b.png" />
      </Attachments>,
    );
    expect(out).toStartWith("<ul");
    expect(out).toContain(`aria-label="${en.attachment.list}"`);
    expect(out.match(/<li/g)?.length).toBe(2);
  });

  test("the variant reaches every item, and an item can override it", () => {
    const out = html(
      <Attachments variant="inline">
        <Attachment name="a.pdf" />
        <Attachment name="b.pdf" variant="grid" />
      </Attachments>,
    );
    expect(out.match(/data-variant="inline"/g)?.length).toBe(2);
    expect(out.match(/data-variant="grid"/g)?.length).toBe(1);
  });
});

describe("Attachment", () => {
  test("keeps the name in its own direction, with the type and size beside it", () => {
    const out = html(
      <Attachment name="تقرير.pdf" type="application/pdf" size={2400000} variant="list" />,
    );
    expect(out).toContain("<bdi");
    expect(out).toContain("تقرير.pdf");
    expect(out).toContain("PDF");
    expect(out).toContain("2.4 MB");
  });

  test("a picture shows itself and its image is decorative; another file shows an icon", () => {
    const picture = html(
      <Attachment name="p.png" type="image/png" src="data:image/png;base64,AAAA" />,
    );
    expect(picture).toContain('alt=""');
    expect(picture).toContain('loading="lazy"');
    expect(html(<Attachment name="a.pdf" />)).not.toContain("<img");
    // A picture without an address falls back to the icon of its kind.
    expect(html(<Attachment name="p.png" type="image/png" />)).not.toContain("<img");
  });

  test("the remove button is named for the file, and there is none without a handler", () => {
    const out = html(<Attachment name="a.pdf" onRemove={() => {}} />);
    expect(out).toContain(`aria-label="${en.attachment.remove("a.pdf")}"`);
    expect(html(<Attachment name="a.pdf" />)).not.toContain("<button");
  });

  test("an upload with progress is a progress bar named for the file", () => {
    const out = html(<Attachment name="a.pdf" status="uploading" progress={40} />);
    expect(out).toContain('role="progressbar"');
    expect(out).toContain('aria-valuenow="40"');
    expect(out).toContain(`aria-label="${en.attachment.uploading("a.pdf")}"`);
    expect(out).toContain("width:40%");
  });

  test("progress is held between 0 and 100", () => {
    expect(html(<Attachment name="a" status="uploading" progress={250} />)).toContain(
      'aria-valuenow="100"',
    );
    expect(html(<Attachment name="a" status="uploading" progress={-5} />)).toContain(
      'aria-valuenow="0"',
    );
  });

  test("an upload of unknown length is a spinner, not a bar", () => {
    const out = html(<Attachment name="a.pdf" status="uploading" />);
    expect(out).not.toContain("progressbar");
    expect(out).toContain('data-slot="loader"');
  });

  test("a failure is an alert that says why, or says it failed", () => {
    expect(html(<Attachment name="a.pdf" status="error" error="Too big" />)).toMatch(
      /role="alert"[^>]*>[\s\S]*Too big/,
    );
    expect(html(<Attachment name="a.pdf" status="error" />)).toContain(en.attachment.failed);
    expect(html(<Attachment name="a.pdf" status="error" />)).toContain('data-status="error"');
  });

  test("a name with an address is a link through Button", () => {
    const out = html(<Attachment name="a.pdf" href="/files/a.pdf" />);
    expect(out).toMatch(/<a [^>]*href="\/files\/a.pdf"/);
    expect(out).toContain('data-slot="button"');
  });

  test("a File gives its name, type and size", () => {
    const file = new File(["hello"], "hello.txt", { type: "text/plain" });
    const out = html(<AttachmentFile file={file} />);
    expect(out).toContain("hello.txt");
    expect(out).toContain("TXT");
    expect(out).toContain("5 byte");
  });

  test("uses logical classes only", () => {
    const out = html(
      <Attachments variant="grid">
        <Attachment name="a.pdf" onRemove={() => {}} />
      </Attachments>,
    );
    expect(out).not.toMatch(
      /\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b|\b(left|right)-\d/,
    );
  });
});

describe("messages", () => {
  test("both languages say every part", () => {
    expect(ar.attachment.list).toMatch(/[\u0600-\u06FF]/);
    expect(ar.attachment.remove("x.pdf")).toContain("x.pdf");
    expect(ar.attachment.remove("x.pdf")).toMatch(/[\u0600-\u06FF]/);
    expect(ar.attachment.uploading("x.pdf")).toContain("x.pdf");
    expect(ar.attachment.failed).toMatch(/[\u0600-\u06FF]/);
  });
});
