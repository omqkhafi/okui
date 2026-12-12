import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
  type EmptyStateVariant,
} from "@/components/okui/empty-state";

const VARIANTS = [
  "bare",
  "outline",
  "dashed",
  "soft",
] as const satisfies readonly EmptyStateVariant[];

// `bare` هو المحتوى وحده. `outline` و`dashed` يضيفان حافة بتباين 3:1، و`soft` سطحًا هادئًا.
export default function EmptyStateVariantsExample() {
  return (
    <div className="grid w-xl max-w-full grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-4">
      {VARIANTS.map((variant) => (
        <EmptyState key={variant} variant={variant} size="sm">
          <EmptyStateMedia />
          <EmptyStateTitle>لا توجد عروض محفوظة</EmptyStateTitle>
          <EmptyStateDescription>
            أنشئ عرضًا لتبقى مرشحاتك المفضلة في متناول يدك. هذا هو <code>{variant}</code>.
          </EmptyStateDescription>
        </EmptyState>
      ))}
    </div>
  );
}
