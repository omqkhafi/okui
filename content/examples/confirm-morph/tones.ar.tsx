import { ConfirmMorph } from "@/components/okui/confirm-morph";

// `tone` colors the answer. A reversible, important action keeps the default tone; an action that
// destroys something is destructive, and its Confirm button carries `data-agent-confirm`.
export default function ConfirmMorphTonesExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ConfirmMorph variant="outline" label="نشر" prompt="النشر للجميع؟" confirmLabel="نشر" />
      <ConfirmMorph
        variant="outline"
        tone="destructive"
        label="إزالة عضو"
        prompt="إزالة سارة؟"
        confirmLabel="إزالة"
      />
    </div>
  );
}
