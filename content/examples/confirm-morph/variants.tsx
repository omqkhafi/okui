import { ConfirmMorph, type ConfirmMorphVariant } from "@/components/okui/confirm-morph";

const VARIANTS: { variant: ConfirmMorphVariant; label: string }[] = [
  { variant: "default", label: "Default" },
  { variant: "outline", label: "Outline" },
  { variant: "secondary", label: "Secondary" },
  { variant: "ghost", label: "Ghost" },
  { variant: "destructive", label: "Destructive" },
];

// The first button takes any look of a Button. Only `destructive` also makes the answer destructive.
export default function ConfirmMorphVariantsExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      {VARIANTS.map(({ variant, label }) => (
        <ConfirmMorph key={variant} variant={variant} label={label} prompt="Are you sure?" />
      ))}
    </div>
  );
}
