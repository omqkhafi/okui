import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Marker } from "@/components/okui/marker";

// A marker has no words of its own: what it says is yours, in the page's language.
export default function MarkerOverviewExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Three shapes</CardTitle>
        <CardDescription>
          A quiet note, a note on a soft fill, and a divider with words in it.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Marker>You switched to Atlas Large</Marker>
        <Marker variant="soft">New messages</Marker>
        <Marker variant="separator">Today</Marker>
      </CardContent>
    </Card>
  );
}
