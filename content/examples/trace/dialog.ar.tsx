import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/okui/dialog";
import {
  Trace,
  TraceButton,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceTitle,
} from "@/components/okui/trace";
import { FileEditIcon } from "@/lib/okui/icons/file-edit";

const DIFF = `- const total = items.length;
+ const total = items.filter(Boolean).length;`;

// سطر يفتح نافذة حوار: مرّر `TraceButton` على أنه `render` للمُشغِّل. تحتفظ النافذة بحالة فتحها وبمفتاح Escape وبالتركيز، ويتسع المكان لقراءة مخرجات طويلة.
export default function TraceDialogExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>فتح خطوة في نافذة</CardTitle>
        <CardDescription>لمخرجات أطول من أن يتسع لها الصف.</CardDescription>
      </CardHeader>
      <CardContent>
        <Trace>
          <TraceItem>
            <Dialog>
              <DialogTrigger render={<TraceButton />}>
                <TraceLine>
                  <TraceIcon icon={FileEditIcon} />
                  <TraceTitle>عدّل الملف count.ts</TraceTitle>
                  <TraceDescription>+1 −1</TraceDescription>
                </TraceLine>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>count.ts</DialogTitle>
                  <DialogDescription>تغيّر سطر واحد.</DialogDescription>
                </DialogHeader>
                <DialogBody>
                  <Code code={DIFF} language="diff" header={false} size="sm" />
                </DialogBody>
              </DialogContent>
            </Dialog>
          </TraceItem>
        </Trace>
      </CardContent>
    </Card>
  );
}
