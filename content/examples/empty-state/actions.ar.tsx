import {
  EmptyState,
  EmptyStateAction,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/okui/empty-state";

// الإجراء الأول هو الرئيسي ويأخذ الشكل الافتراضي. وغيره `outline` أو `ghost`، والرابط زر مع `render`.
export default function EmptyStateActionsExample() {
  return (
    <EmptyState variant="outline" className="w-xl max-w-full">
      <EmptyStateMedia />
      <EmptyStateTitle>لا توجد فواتير بعد</EmptyStateTitle>
      <EmptyStateDescription>
        الفواتير التي ترسلها تظهر هنا مع حالتها وما بقي مستحقًا.
      </EmptyStateDescription>
      <EmptyStateActions>
        <EmptyStateAction>إنشاء فاتورة</EmptyStateAction>
        <EmptyStateAction variant="secondary">استيراد من ملف</EmptyStateAction>
        <EmptyStateAction variant="ghost" render={<a href="#guide" />}>
          اقرأ الدليل
        </EmptyStateAction>
      </EmptyStateActions>
    </EmptyState>
  );
}
