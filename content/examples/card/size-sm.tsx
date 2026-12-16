import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

// `sm` spaces the parts by 16 px: the same `--ok-card-spacing`, with a smaller value.
export default function CardSizeSmExample() {
  return (
    <Card size="sm" className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Project update</CardTitle>
        <CardDescription>What changed this week.</CardDescription>
      </CardHeader>
      <CardContent>Three tasks were finished and two are waiting for review.</CardContent>
    </Card>
  );
}
