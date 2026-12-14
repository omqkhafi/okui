import { ConfirmButton, type ConfirmButtonVariant } from "@/components/okui/confirm-button";

const VARIANTS: { variant: ConfirmButtonVariant; label: string }[] = [
  { variant: "default", label: "Default" },
  { variant: "secondary", label: "Secondary" },
  { variant: "ghost", label: "Ghost" },
  { variant: "destructive", label: "Destructive" },
];

// The first button takes any look of a Button. Only `destructive` also makes the answer destructive.
export default function ConfirmButtonVariantsExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      {VARIANTS.map(({ variant, label }) => (
        <ConfirmButton key={variant} variant={variant} label={label} prompt="Are you sure?" />
      ))}
    </div>
  );
}
