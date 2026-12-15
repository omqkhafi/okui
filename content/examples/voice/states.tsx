import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Voice, type VoiceProps } from "@/components/okui/voice";

const STATES: { state: NonNullable<VoiceProps["state"]>; label: string; activity: number }[] = [
  { state: "idle", label: "Idle", activity: 0 },
  { state: "listening", label: "Listening", activity: 0.35 },
  { state: "speaking", label: "Speaking", activity: 0.7 },
  { state: "processing", label: "Thinking", activity: 0 },
];

// Thinking ignores the voice level: it gathers the strands and sends a bright head round them.
export default function VoiceStatesExample() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Four states</CardTitle>
        <CardDescription>
          Idle breathes, listening and speaking follow the voice, thinking turns on its own.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-6 py-4 text-center text-sm text-muted-foreground sm:grid-cols-4">
        {STATES.map((item) => (
          <div key={item.state} className="flex flex-col items-center gap-3">
            <Voice type="ring" state={item.state} activity={item.activity} />
            <span>{item.label}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
