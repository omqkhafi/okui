"use client";

import { useState } from "react";

import { Attachment, Attachments } from "@/components/okui/attachment";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";

// A small picture, drawn in the page, so the example needs no network.
const PICTURE = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#94a3b8"/><stop offset="1" stop-color="#334155"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><circle cx="56" cy="24" r="9" fill="#e2e8f0"/><path d="M0 80 28 40l20 24 12-12 20 28z" fill="#0f172a" opacity=".6"/></svg>',
)}`;

const FILES = [
  { name: "تقرير-2026.pdf", type: "application/pdf", size: 2400000 },
  { name: "budget.xlsx", type: "", size: 84000 },
  { name: "photo.png", type: "image/png", size: 1250000 },
  { name: "ملاحظات.md", type: "text/markdown", size: 3200 },
  { name: "backup.zip", type: "application/zip", size: 48000000 },
];

// يُعرض الاسم كما هو ويحتفظ باتجاهه. والنوع والحجم يأتيان من الملف، والحجم بالوحدة التي تناسبه.
export default function AttachmentOverviewExample() {
  const [files, setFiles] = useState(FILES);
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>الملفات في رسالة</CardTitle>
        <CardDescription>الصورة تعرض نفسها، وكل ملف آخر يعرض أيقونة نوعه.</CardDescription>
      </CardHeader>
      <CardContent>
        <Attachments>
          {files.map((file) => (
            <Attachment
              key={file.name}
              {...file}
              src={file.type.startsWith("image/") ? PICTURE : undefined}
              onRemove={() => setFiles((all) => all.filter((item) => item !== file))}
            />
          ))}
        </Attachments>
      </CardContent>
      {files.length < FILES.length ? (
        <CardFooter>
          <Button variant="secondary" size="sm" onClick={() => setFiles(FILES)}>
            ابدأ من جديد
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}
