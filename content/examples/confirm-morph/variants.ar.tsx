import { ConfirmMorph, type ConfirmMorphVariant } from "@/components/okui/confirm-morph";

const VARIANTS: { variant: ConfirmMorphVariant; label: string }[] = [
  { variant: "default", label: "افتراضي" },
  { variant: "outline", label: "محدد" },
  { variant: "secondary", label: "ثانوي" },
  { variant: "ghost", label: "شفاف" },
  { variant: "destructive", label: "مدمّر" },
];

// The first button takes any look of a Button. Only `destructive` also makes the answer destructive.
export default function ConfirmMorphVariantsExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      {VARIANTS.map(({ variant, label }) => (
        <ConfirmMorph key={variant} variant={variant} label={label} prompt="هل أنت متأكد؟" />
      ))}
    </div>
  );
}
