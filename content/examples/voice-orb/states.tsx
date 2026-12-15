import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { VoiceOrb } from "@/components/okui/voice-orb";

// `active={false}` holds it still but leaves it on the page. Give it an `aria-label` when it is the only sign of the state.
export default function VoiceOrbStatesExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Quiet, speaking, paused</CardTitle>
        <CardDescription>
          With no level it breathes. Off, it settles and holds still.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-4 py-4 text-center text-sm text-muted-foreground">
        <div className="flex flex-col items-center gap-6">
          <VoiceOrb aria-label="Quiet, waiting for a voice" className="my-3" />
          <span>Quiet</span>
        </div>
        <div className="flex flex-col items-center gap-6">
          <VoiceOrb activity={0.75} aria-label="Speaking" className="my-3" />
          <span>Speaking</span>
        </div>
        <div className="flex flex-col items-center gap-6">
          <VoiceOrb active={false} aria-label="Paused" className="my-3" />
          <span>Paused</span>
        </div>
      </CardContent>
    </Card>
  );
}
