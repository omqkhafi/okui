import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { EmptyState, EmptyStateAction } from "@/components/okui/empty-state";

// `fill` يأخذ ارتفاع حاويته ويوسّط محتواه فيه، فتقع الحالة في وسط بطاقة أو قائمة أو جدول
// مهما كان ارتفاعه.
export default function EmptyStateFillExample() {
  return (
    <Card className="h-80 w-xl max-w-full">
      <CardHeader>
        <CardTitle>أعضاء الفريق</CardTitle>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col">
        <EmptyState
          fill
          size="sm"
          variant="dashed"
          preset="no-data"
          live="off"
          actions={<EmptyStateAction>دعوة أشخاص</EmptyStateAction>}
        />
      </CardContent>
    </Card>
  );
}
