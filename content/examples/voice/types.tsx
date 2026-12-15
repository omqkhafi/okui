import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Voice } from "@/components/okui/voice";

export default function VoiceTypesExample() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Orb, ring and mono</CardTitle>
        <CardDescription>
          The same props draw all three. Mono is the ring in the text color, with no glow.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-4 py-4 text-center text-sm text-muted-foreground">
        <div className="flex flex-col items-center gap-3">
          <Voice type="orb" activity={0.45} />
          <span>Orb</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <Voice type="ring" activity={0.45} />
          <span>Ring</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <Voice type="mono" activity={0.45} />
          <span>Mono</span>
        </div>
      </CardContent>
    </Card>
  );
}
