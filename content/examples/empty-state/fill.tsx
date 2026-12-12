import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { EmptyState, EmptyStateAction } from "@/components/okui/empty-state";

// `fill` takes the height of its container and centers its content in it, so the state sits in the
// middle of a card, a list or a table body of any height.
export default function EmptyStateFillExample() {
  return (
    <Card className="h-80 w-xl max-w-full">
      <CardHeader>
        <CardTitle>Team members</CardTitle>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col">
        <EmptyState
          fill
          size="sm"
          variant="dashed"
          preset="no-data"
          live="off"
          actions={<EmptyStateAction>Invite people</EmptyStateAction>}
        />
      </CardContent>
    </Card>
  );
}
