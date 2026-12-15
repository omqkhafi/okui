import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { VoiceOrb } from "@/components/okui/voice-orb";

// The rings swell past the box, so leave room around it.
export default function VoiceOrbSizesExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>ثلاثة أحجام</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center justify-around py-8">
        <VoiceOrb size="sm" activity={0.4} />
        <VoiceOrb activity={0.4} />
        <VoiceOrb size="lg" activity={0.4} />
      </CardContent>
    </Card>
  );
}
