import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

// The default card has an edge and sits on the page as its own surface.
export default function CardVariantDefaultExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Project update</CardTitle>
        <CardDescription>What changed this week.</CardDescription>
      </CardHeader>
      <CardContent>Three tasks were finished and two were moved to next week.</CardContent>
    </Card>
  );
}
