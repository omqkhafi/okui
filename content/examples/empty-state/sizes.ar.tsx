import { EmptyState, EmptyStateAction, type EmptyStateSize } from "@/components/okui/empty-state";

const SIZES = ["sm", "md", "lg"] as const satisfies readonly EmptyStateSize[];

// الحشو وصندوق الوسائط وأيقونته والنص والأزرار كلها تتبع الحجم.
export default function EmptyStateSizesExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-4">
      {SIZES.map((size) => (
        <EmptyState
          key={size}
          preset="no-data"
          size={size}
          variant="outline"
          live="off"
          actions={
            <>
              <EmptyStateAction>إنشاء عنصر</EmptyStateAction>
              <EmptyStateAction variant="secondary">استيراد</EmptyStateAction>
            </>
          }
        />
      ))}
    </div>
  );
}
