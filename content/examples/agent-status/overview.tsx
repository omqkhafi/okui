import { AgentStatus, type AgentPhase } from "@/components/okui/agent-status";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

const PHASES: { phase: AgentPhase; label?: string; elapsed?: number }[] = [
  { phase: "idle" },
  { phase: "thinking", label: "Reading the brief", elapsed: 4 },
  { phase: "working", label: "Editing src/app.ts", elapsed: 38 },
  { phase: "waiting", label: "Needs a decision", elapsed: 71 },
  { phase: "paused", label: "Stopped by you", elapsed: 95 },
  { phase: "done", label: "3 files changed", elapsed: 126 },
  { phase: "error", label: "Tests failed", elapsed: 64 },
];

export default function AgentStatusOverviewExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Seven phases</CardTitle>
        <CardDescription>Waiting means the agent needs you, so the move is yours.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-2">
        {PHASES.map((item) => (
          <AgentStatus key={item.phase} {...item} />
        ))}
      </CardContent>
    </Card>
  );
}
