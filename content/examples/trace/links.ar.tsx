import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceLink,
  TraceTitle,
} from "@/components/okui/trace";
import { GlobeIcon } from "@/lib/okui/icons/globe";

// قائمة مصادر: ملخص يقول كم عددها، ورابط لكل مصدر. الرابط `external` يُفتح في تبويب جديد ويعرض سهمًا ويخبر قارئ الشاشة بذلك.
export default function TraceLinksExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>المصادر</CardTitle>
        <CardDescription>كل مصدر رابط عادي داخل القائمة.</CardDescription>
      </CardHeader>
      <CardContent>
        <Trace>
          <TraceItem>
            <TraceCollapsible defaultOpen>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon icon={GlobeIcon} />
                  <TraceTitle>استخدم 3 مصادر</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <Trace>
                  <TraceItem>
                    <TraceLink href="https://example.com/docs/streaming" external>
                      <TraceLine>
                        <TraceTitle>الردود المبثوثة</TraceTitle>
                      </TraceLine>
                    </TraceLink>
                  </TraceItem>
                  <TraceItem>
                    <TraceLink href="https://example.com/docs/markdown" external>
                      <TraceLine>
                        <TraceTitle>Markdown أثناء البثّ</TraceTitle>
                      </TraceLine>
                    </TraceLink>
                  </TraceItem>
                  <TraceItem>
                    <TraceLink href="#usage">
                      <TraceLine>
                        <TraceTitle>العودة إلى قسم الاستخدام</TraceTitle>
                      </TraceLine>
                    </TraceLink>
                  </TraceItem>
                </Trace>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </TraceItem>
        </Trace>
      </CardContent>
    </Card>
  );
}
