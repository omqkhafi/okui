import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceTitle,
} from "@/components/okui/trace";
import { SearchIcon } from "@/lib/okui/icons/search";

// ملخص يُفتح على خطواته: الصف زر له `aria-expanded`، والخطوات Trace قائم بذاته. يُبقي `keepMounted` الخطوات في الصفحة وهو مغلق، فالخطوة التي كانت مفتوحة تبقى مفتوحة عند فتح الملخص من جديد.
export default function TraceDetailsExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>ملخص وخطواته</CardTitle>
        <CardDescription>افتح الملخص لترى كل خطوة.</CardDescription>
      </CardHeader>
      <CardContent>
        <Trace>
          <TraceItem>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon icon={SearchIcon} />
                  <TraceTitle>بحث في 3 خطوات</TraceTitle>
                  <TraceDescription>12 ث</TraceDescription>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                <Trace>
                  <TraceItem>
                    <TraceCollapsible>
                      <TraceCollapsibleTrigger>
                        <TraceLine>
                          <TraceIcon />
                          <TraceTitle>بحث عن «عرض Markdown أثناء البثّ»</TraceTitle>
                        </TraceLine>
                      </TraceCollapsibleTrigger>
                      <TraceCollapsibleContent>
                        8 نتائج. أول نتيجتين تتناولان الصياغة غير المكتملة أثناء البثّ.
                      </TraceCollapsibleContent>
                    </TraceCollapsible>
                  </TraceItem>
                  <TraceItem>
                    <TraceLine>
                      <TraceIcon />
                      <TraceTitle>قرأ النتيجة الأولى</TraceTitle>
                    </TraceLine>
                  </TraceItem>
                  <TraceItem>
                    <TraceLine>
                      <TraceIcon />
                      <TraceTitle>كتب ملخصًا</TraceTitle>
                    </TraceLine>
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
