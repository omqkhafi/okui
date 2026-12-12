import {
  EmptyState,
  EmptyStateAction,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/okui/empty-state";

// الإجراء المدمر زر بـ`variant="destructive"`، فيحمل `data-agent-confirm` ويسأل الوكيل شخصًا
// قبل أن ينفذه.
export default function EmptyStateDestructiveActionExample() {
  return (
    <EmptyState preset="error" variant="outline" size="sm" live="off" className="w-xl max-w-full">
      <EmptyStateMedia />
      <EmptyStateTitle>لم تتم مزامنة تغييراتك</EmptyStateTitle>
      <EmptyStateDescription>
        حاول مرة أخرى، أو تجاهل ما على هذا الجهاز وابدأ من النسخة المحفوظة.
      </EmptyStateDescription>
      <EmptyStateActions>
        <EmptyStateAction>حاول مرة أخرى</EmptyStateAction>
        <EmptyStateAction variant="destructive">تجاهل التغييرات</EmptyStateAction>
      </EmptyStateActions>
    </EmptyState>
  );
}
