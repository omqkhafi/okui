import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Voice, type VoiceProps } from "@/components/okui/voice";

const STATES: { state: NonNullable<VoiceProps["state"]>; label: string; activity: number }[] = [
  { state: "idle", label: "انتظار", activity: 0 },
  { state: "listening", label: "استماع", activity: 0.35 },
  { state: "speaking", label: "حديث", activity: 0.7 },
  { state: "processing", label: "تفكير", activity: 0 },
];

// التفكير يتجاهل مستوى الصوت: يجمع الخيوط ويدير حولها رأسًا ساطعًا.
export default function VoiceStatesExample() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>أربع حالات</CardTitle>
        <CardDescription>
          الانتظار يتنفس، والاستماع والحديث يتبعان الصوت، والتفكير يدور وحده.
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
