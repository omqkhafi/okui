import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

// `default` spaces the parts by 24 px.
export default function CardSizeDefaultExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Project update</CardTitle>
        <CardDescription>What changed this week.</CardDescription>
      </CardHeader>
      <CardContent>Three tasks were finished and two are waiting for review.</CardContent>
    </Card>
  );
}
