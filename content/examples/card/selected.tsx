import { Card, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

// `selected` is only a look: the primary edge and a ring. The control inside owns the state, so
// nothing is announced from the card.
export default function CardSelectedExample() {
  return (
    <div className="flex w-full max-w-md gap-4">
      <Card selected size="sm" className="flex-1">
        <CardHeader>
          <CardTitle>Project update</CardTitle>
          <CardDescription>Selected</CardDescription>
        </CardHeader>
      </Card>
      <Card size="sm" className="flex-1">
        <CardHeader>
          <CardTitle>Project update</CardTitle>
          <CardDescription>Not selected</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
