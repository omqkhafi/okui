import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";

// The title is a div. `as` makes it a heading, from h2 to h4, where the page's outline needs one.
export default function CardHeadingExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle as="h3">Project update</CardTitle>
      </CardHeader>
      <CardContent>Three tasks were finished and two are waiting for review.</CardContent>
    </Card>
  );
}
