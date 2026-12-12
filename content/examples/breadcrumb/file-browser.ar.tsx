import { Folder01Icon } from "@hugeicons/core-free-icons";
import * as React from "react";
import { Breadcrumb } from "@/components/okui/breadcrumb";
import { Button } from "@/components/okui/button";

const folders = ["الملفات", "المشاريع", "الإطلاق", "التصميم", "المُصدَّرة", "النهائية"];

// A path that is not made of pages: the steps are buttons with `onClick`. Choosing one goes up to that folder,
// and a long path folds into the gap.
export default function BreadcrumbFileBrowserExample() {
  const [depth, setDepth] = React.useState(folders.length);
  return (
    <div className="flex flex-col items-start gap-3">
      <Breadcrumb
        aria-label="المجلد"
        maxItems={4}
        items={folders.slice(0, depth).map((label, index) => ({
          label,
          icon: index === 0 ? Folder01Icon : undefined,
          onClick: () => setDepth(index + 1),
        }))}
      />
      <Button
        variant="outline"
        size="sm"
        disabled={depth === folders.length}
        onClick={() => setDepth(Math.min(folders.length, depth + 1))}
      >
        افتح المجلد التالي
      </Button>
    </div>
  );
}
