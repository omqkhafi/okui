import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceTitle,
} from "@/components/okui/trace";
import { FileEditIcon } from "@/lib/okui/icons/file-edit";
import { SearchIcon } from "@/lib/okui/icons/search";
import { TerminalIcon } from "@/lib/okui/icons/terminal";

// لكل خطوة الشكل نفسه: أيقونة وعنوان بجملة وتفصيل لا يُقطع. العنوان يقول ما حدث، فلا يحتاج قارئ الشاشة إلى شيء آخر.
export default function TraceOverviewExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>إصلاح البناء الفاشل</CardTitle>
        <CardDescription>ما فعله الوكيل، بالترتيب الذي فعله.</CardDescription>
      </CardHeader>
      <CardContent>
        <Trace>
          <TraceItem>
            <TraceLine>
              <TraceIcon icon={SearchIcon} />
              <TraceTitle>بحث عن «خطأ في النوع» في المشروع</TraceTitle>
            </TraceLine>
          </TraceItem>
          <TraceItem>
            <TraceLine>
              <TraceIcon icon={FileEditIcon} />
              <TraceTitle>عدّل الملف save.ts</TraceTitle>
              <TraceDescription>+4 −1</TraceDescription>
            </TraceLine>
          </TraceItem>
          <TraceItem>
            <TraceLine status="running">
              <TraceIcon icon={TerminalIcon} />
              <TraceTitle>جارٍ تشغيل bun run build</TraceTitle>
            </TraceLine>
          </TraceItem>
          <TraceItem>
            <TraceLine status="pending">
              <TraceIcon />
              <TraceTitle>تشغيل bun test</TraceTitle>
            </TraceLine>
          </TraceItem>
        </Trace>
      </CardContent>
    </Card>
  );
}
