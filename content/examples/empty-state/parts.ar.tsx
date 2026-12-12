import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/okui/empty-state";

// الإعداد المسبق يملأ الجزء الذي لا أبناء له. وإن أعطيت الجزء أبناءً صار لك، وبقيت بقية الأجزاء
// من الإعداد: هنا الأيقونة والوصف من الإعداد، والعنوان ليس منه.
export default function EmptyStatePartsExample() {
  return (
    <EmptyState preset="no-data" variant="outline" live="off" className="w-xl max-w-full">
      <EmptyStateMedia />
      <EmptyStateTitle as="h2">لا توجد مهام في هذا المشروع</EmptyStateTitle>
      <EmptyStateDescription />
    </EmptyState>
  );
}
