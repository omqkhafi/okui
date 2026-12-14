import { Button } from "@/components/okui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { EditIcon } from "@/lib/okui/icons/edit";
import { TrashIcon } from "@/lib/okui/icons/trash";

const FILES = ["report-2026.pdf", "budget.xlsx"];

export default function ButtonIconActionsExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Attachments</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {FILES.map((file) => (
          <div
            key={file}
            className="flex items-center justify-between gap-3 rounded-(--ok-radius-control) bg-muted/50 py-1.5 ps-3 pe-1.5"
          >
            <span className="truncate text-sm">{file}</span>
            <div className="flex items-center gap-0.5">
              <Button size="icon-sm" variant="ghost" aria-label={`Copy link to ${file}`}>
                <Icon icon={CopyIcon} />
              </Button>
              <Button size="icon-sm" variant="ghost" aria-label={`Rename ${file}`}>
                <Icon icon={EditIcon} />
              </Button>
              <Button size="icon-sm" variant="ghost" aria-label={`Delete ${file}`}>
                <Icon icon={TrashIcon} />
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
