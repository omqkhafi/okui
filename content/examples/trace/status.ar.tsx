import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceTitle,
} from "@/components/okui/trace";

// الحالة في العنوان كما هي في الأيقونة واللون: من لا يميّز الألوان أو يسمع الصفحة يقرأ الشيء نفسه. اكتب العنوان بزمن الحالة.
export default function TraceStatusExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>أربع حالات</CardTitle>
        <CardDescription>
          المنتهي بلا حالة. الجاري يلمع، ويتوقف اللمعان عند تفضيل تقليل الحركة.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Trace>
          <TraceItem>
            <TraceLine>
              <TraceIcon />
              <TraceTitle>شُغّل bun install</TraceTitle>
              <TraceDescription>1.8 ث</TraceDescription>
            </TraceLine>
          </TraceItem>
          <TraceItem>
            <TraceLine status="running">
              <TraceIcon />
              <TraceTitle>جارٍ تشغيل bun run build</TraceTitle>
            </TraceLine>
          </TraceItem>
          <TraceItem>
            <TraceLine status="error">
              <TraceIcon />
              <TraceTitle>تعذّر تشغيل bun run lint</TraceTitle>
              <TraceDescription>الخروج 1</TraceDescription>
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
