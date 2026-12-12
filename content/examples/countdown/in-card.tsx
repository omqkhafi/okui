import { Badge } from "@/components/okui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Countdown } from "@/components/okui/countdown";

// A countdown is an inline element, so it fits where a badge or a line of text would.
export default function CountdownInCardExample() {
  return (
    <Card className="w-80 max-w-full">
      <CardHeader>
        <CardTitle>Spring sale</CardTitle>
        <CardDescription>Everything for the garden.</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-3">
        <Badge variant="warning">Ends soon</Badge>
        <Countdown
          format="clock"
          size="sm"
          variant="outline"
          duration={5_400}
          units={["hours", "minutes", "seconds"]}
          label="Sale ends in"
        />
      </CardContent>
    </Card>
  );
}
