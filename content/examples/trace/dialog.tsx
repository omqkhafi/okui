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

// A line that opens a dialog: give `TraceButton` as the `render` of the trigger. The dialog keeps its
// own open state, Escape and focus, and a long output has room to be read.
export default function TraceDialogExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Open a step in a dialog</CardTitle>
        <CardDescription>For output that is too long for the row.</CardDescription>
      </CardHeader>
      <CardContent>
        <Trace>
          <TraceItem>
            <Dialog>
              <DialogTrigger render={<TraceButton />}>
                <TraceLine>
                  <TraceIcon icon={FileEditIcon} />
                  <TraceTitle>Edited count.ts</TraceTitle>
                  <TraceDescription>+1 −1</TraceDescription>
                </TraceLine>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>count.ts</DialogTitle>
                  <DialogDescription>One line changed.</DialogDescription>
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
