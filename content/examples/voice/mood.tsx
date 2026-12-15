import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Voice } from "@/components/okui/voice";

// `emotion` and `direction` come from you. A model that reads the mood of the words, or two microphones that hear the side, can feed them.
export default function VoiceMoodExample() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Mood and lean</CardTitle>
        <CardDescription>
          A mood tints the colors: green when positive, red when negative. A lean moves the ring
          toward whoever is speaking.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-4 py-4 text-center text-sm text-muted-foreground">
        <div className="flex flex-col items-center gap-3">
          <Voice type="ring" activity={0.5} emotion="positive" />
          <span>Positive</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <Voice type="ring" activity={0.5} emotion="negative" />
          <span>Negative</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <Voice type="ring" activity={0.5} direction={1} />
          <span>Right</span>
        </div>
      </CardContent>
    </Card>
  );
}
