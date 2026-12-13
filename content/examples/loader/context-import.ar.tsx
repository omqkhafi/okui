"use client";

import * as React from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { FileIcon } from "@/lib/okui/icons/file";

type Status = "waiting" | "uploading" | "done";

const files = [
  { name: "جهات-الاتصال.csv", size: "184 ك.ب", ms: 1500 },
  { name: "العملاء.xlsx", size: "2.4 م.ب", ms: 2600 },
  { name: "الأرشيف.zip", size: "18 م.ب", ms: 3600 },
];

// An import dialog with one row for each file. Every row is its own region and has one Loader, so
// each upload is announced by its own name. A finished row swaps the Loader for a Badge.
export default function LoaderContextImportExample() {
  const [status, setStatus] = React.useState<Status[]>(files.map(() => "waiting"));
  const running = status.includes("uploading");

  function start() {
    setStatus(files.map(() => "uploading"));
    files.forEach((file, index) => {
      setTimeout(() => {
        setStatus((current) => current.map((value, i) => (i === index ? "done" : value)));
      }, file.ms);
    });
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>استيراد جهات الاتصال</CardTitle>
        <CardDescription>ثلاثة ملفات جاهزة للرفع.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ul className="divide-y divide-border rounded-(--ok-radius-surface) border border-border">
          {files.map((file, index) => (
            <li
              key={file.name}
              aria-busy={status[index] === "uploading"}
              className="flex items-center gap-3 p-3"
            >
              <Icon icon={FileIcon} className="text-muted-foreground" />
              <div className="flex flex-1 flex-col">
                <span className="text-sm font-medium">{file.name}</span>
                <span className="text-sm text-muted-foreground">{file.size}</span>
              </div>
              {status[index] === "uploading" ? (
                <Loader variant="bars" size="sm" label={`جارٍ رفع ${file.name}`} />
              ) : null}
              {status[index] === "done" ? <Badge variant="success">تم الرفع</Badge> : null}
            </li>
          ))}
        </ul>
        <Button
          className="self-end"
          disabled={running || status.every((value) => value === "done")}
          onClick={start}
        >
          بدء الاستيراد
        </Button>
      </CardContent>
    </Card>
  );
}
