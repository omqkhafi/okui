import { EmptyState, EmptyStateAction } from "@/components/okui/empty-state";

// `align="start"` يبقي المحتوى عند بداية السطر. و`orientation="horizontal"` يضع الوسائط بجانب
// النص، ويكون دائمًا عند البداية.
export default function EmptyStateLayoutExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-4">
      <EmptyState
        preset="first-use"
        variant="outline"
        align="start"
        live="off"
        actions={<EmptyStateAction>إنشاء مشروع</EmptyStateAction>}
      />
      <EmptyState
        preset="first-use"
        variant="soft"
        orientation="horizontal"
        live="off"
        actions={<EmptyStateAction>إنشاء مشروع</EmptyStateAction>}
      />
    </div>
  );
}
