"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Toaster, useToaster } from "@/components/okui/toast";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "@/components/okui/toolbar";
import { ArchiveIcon } from "@/lib/okui/icons/archive";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { CornerUpRightIcon } from "@/lib/okui/icons/corner-up-right";
import { ReplyIcon } from "@/lib/okui/icons/reply";
import { TrashIcon } from "@/lib/okui/icons/trash";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Point at a button or reach it with the arrow keys and its name opens while the others make room;
// the bar goes back to `defaultExpanded` when you leave. A `doneLabel` confirms in place, after the
// promise of `onClick` settles. A reply and a forward happen elsewhere, so a toast says so.
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ToolbarLabelsExample() {
  const outcome = useOutcome(); // @outcome
  const toaster = useToaster();
  const elsewhere = (action: string, message: string) => {
    outcome(action); // @outcome
    toaster.success(message);
  };

  return (
    <>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>مراجعة ميزانية الربع الثالث</CardTitle>
          <CardDescription>سارة حداد، 10:24</CardDescription>
        </CardHeader>
        <CardContent>
          <p>وصلت الأرقام. هل تطّلع عليها قبل الخميس؟</p>
        </CardContent>
        <CardFooter>
          <Toolbar surface="bare" aria-label="إجراءات الرسالة" expandLabels defaultExpanded="reply">
            <ToolbarButton value="reply" label="رد" onClick={() => elsewhere("reply", "أُعدّ الرد")}>
              <Icon icon={ReplyIcon} />
            </ToolbarButton>
            <ToolbarButton label="إعادة توجيه" onClick={() => elsewhere("forward", "أُعيد توجيهها")}>
              <Icon icon={CornerUpRightIcon} />
            </ToolbarButton>
            <ToolbarButton
              label="أرشفة"
              doneLabel="أُرشفت"
              onClick={async () => {
                await wait(900);
                outcome("archive"); // @outcome
              }}
            >
              <Icon icon={ArchiveIcon} />
            </ToolbarButton>
            <ToolbarButton
              label="تأجيل"
              doneLabel="أُجّلت"
              onClick={() => outcome("snooze")} // @outcome
            >
              <Icon icon={ClockIcon} />
            </ToolbarButton>
            <ToolbarSeparator />
            <ToolbarButton
              variant="destructive"
              label="حذف"
              doneLabel="حُذفت"
              onClick={() => outcome("delete")} // @outcome
            >
              <Icon icon={TrashIcon} />
            </ToolbarButton>
          </Toolbar>
        </CardFooter>
      </Card>
      <Toaster toaster={toaster} />
    </>
  );
}
