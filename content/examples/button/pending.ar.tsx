"use client";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { DownloadIcon } from "@/lib/okui/icons/download";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonPendingExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button variant="secondary" onClick={() => wait(2000)}>
        <Icon icon={DownloadIcon} data-icon="inline-start" />
        تصدير التقرير
      </Button>
      <Button loadingText="جارٍ تجهيز الملف" onClick={() => wait(2000)}>
        تنزيل الفاتورة
      </Button>
    </div>
  );
}
