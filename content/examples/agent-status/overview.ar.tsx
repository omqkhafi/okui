import { AgentStatus, type AgentPhase } from "@/components/okui/agent-status";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

const PHASES: { phase: AgentPhase; label?: string; elapsed?: number }[] = [
  { phase: "idle" },
  { phase: "thinking", label: "يقرأ الطلب", elapsed: 4 },
  { phase: "working", label: "يعدّل src/app.ts", elapsed: 38 },
  { phase: "waiting", label: "يحتاج قرارًا", elapsed: 71 },
  { phase: "paused", label: "أوقفتَه", elapsed: 95 },
  { phase: "done", label: "تغيّرت ثلاثة ملفات", elapsed: 126 },
  { phase: "error", label: "فشلت الاختبارات", elapsed: 64 },
];

export default function AgentStatusOverviewExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>سبع مراحل</CardTitle>
        <CardDescription>الانتظار يعني أن الوكيل يحتاجك، فالدور دورك.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-2">
        {PHASES.map((item) => (
          <AgentStatus key={item.phase} {...item} />
        ))}
      </CardContent>
    </Card>
  );
}
