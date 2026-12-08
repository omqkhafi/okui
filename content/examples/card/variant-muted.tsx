import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

// `muted` is a quiet fill with no edge, for a card on a busy surface.
export default function CardVariantMutedExample() {
  return (
    <Card variant="muted" className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Project update</CardTitle>
        <CardDescription>What changed this week.</CardDescription>
      </CardHeader>
      <CardContent>Three tasks were finished and two are waiting for review.</CardContent>
    </Card>
  );
}
