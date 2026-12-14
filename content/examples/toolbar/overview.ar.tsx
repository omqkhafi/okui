"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Textarea } from "@/components/okui/textarea";
import { Toaster, useToaster } from "@/components/okui/toast";
import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/okui/toolbar";
import { AlignCenterIcon } from "@/lib/okui/icons/align-center";
import { AlignLeftIcon } from "@/lib/okui/icons/align-left";
import { AlignRightIcon } from "@/lib/okui/icons/align-right";
import { LinkIcon } from "@/lib/okui/icons/link";
import { RedoIcon } from "@/lib/okui/icons/redo";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { TextUnderlineIcon } from "@/lib/okui/icons/text-underline";
import { UndoIcon } from "@/lib/okui/icons/undo";
import { useOutcome } from "@/docs/outcome"; // @outcome

const STYLES: Record<string, string> = {
  bold: "font-bold",
  italic: "italic",
  underline: "underline",
  start: "text-start",
  center: "text-center",
  end: "text-end",
};
const FIRST = { text: "انتقل الإطلاق إلى الخميس.", styles: ["bold"], align: "start" };

// A note editor. The bar sits in the card's header with no box of its own (`surface="bare"`). Tab enters
// it once and the arrow keys move along it, through the toggle groups too, and `overflow="scroll"` keeps
// it on one line on a narrow screen. The align icons do not mirror by themselves: `rtl:-scale-x-100`.
export default function ToolbarOverviewExample() {
  const outcome = useOutcome(); // @outcome
  const [history, setHistory] = useState([FIRST]);
  const [at, setAt] = useState(0);
  const toaster = useToaster();
  const note = history[at]!;
  // A change from the bar is a step Undo can take back.
  const change = (patch: Partial<typeof FIRST>) => {
    setHistory([...history.slice(0, at + 1), { ...note, ...patch }]);
    setAt(at + 1);
    outcome({ ...note, ...patch }); // @outcome
  };

  return (
    <>
      <Card className="w-full max-w-xl">
        <CardHeader>
          <Toolbar surface="bare" overflow="scroll" aria-label="تنسيق الملاحظة">
            <ToolbarButton
              icon
              aria-label="تراجع"
              disabled={at === 0}
              onClick={() => setAt(at - 1)}
            >
              <Icon icon={UndoIcon} />
            </ToolbarButton>
            <ToolbarButton
              icon
              aria-label="إعادة"
              disabled={at === history.length - 1}
              onClick={() => setAt(at + 1)}
            >
              <Icon icon={RedoIcon} />
            </ToolbarButton>
            <ToolbarSeparator />
            <ToolbarToggleGroup
              multiple
              aria-label="نمط النص"
              value={note.styles}
              onValueChange={(styles) => change({ styles })}
            >
              <ToolbarToggleItem value="bold" aria-label="غامق">
                <Icon icon={TextBoldIcon} />
              </ToolbarToggleItem>
              <ToolbarToggleItem value="italic" aria-label="مائل">
                <Icon icon={TextItalicIcon} />
              </ToolbarToggleItem>
              <ToolbarToggleItem value="underline" aria-label="تسطير">
                <Icon icon={TextUnderlineIcon} />
              </ToolbarToggleItem>
            </ToolbarToggleGroup>
            <ToolbarSeparator />
            <ToolbarToggleGroup
              deselectable={false}
              aria-label="المحاذاة"
              value={[note.align]}
              onValueChange={(value) => change({ align: value[0]! })}
            >
              <ToolbarToggleItem value="start" aria-label="محاذاة إلى البداية">
                <Icon icon={AlignLeftIcon} className="rtl:-scale-x-100" />
              </ToolbarToggleItem>
              <ToolbarToggleItem value="center" aria-label="محاذاة إلى الوسط">
                <Icon icon={AlignCenterIcon} />
              </ToolbarToggleItem>
              <ToolbarToggleItem value="end" aria-label="محاذاة إلى النهاية">
                <Icon icon={AlignRightIcon} className="rtl:-scale-x-100" />
              </ToolbarToggleItem>
            </ToolbarToggleGroup>
            <ToolbarSeparator />
            <ToolbarButton
              icon
              aria-label="إدراج رابط"
              onClick={() => change({ text: `${note.text} https://example.com` })}
            >
              <Icon icon={LinkIcon} />
            </ToolbarButton>
          </Toolbar>
        </CardHeader>
        <CardContent>
          <Textarea
            aria-label="الملاحظة"
            placeholder="اكتب ملاحظة"
            rows={4}
            fullWidth
            className={[...note.styles, note.align].map((key) => STYLES[key]).join(" ")}
            value={note.text}
            // Typing belongs to the step it is in; the field has its own undo for letters.
            onChange={(event) => {
              const text = event.target.value;
              setHistory([...history.slice(0, at), { ...note, text }]);
            }}
          />
        </CardContent>
        <CardFooter className="justify-end">
          <Button onClick={() => toaster.success("حُفظت")}>حفظ</Button>
        </CardFooter>
      </Card>
      <Toaster toaster={toaster} />
    </>
  );
}
