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
        <div key={variant} className="flex items-center gap-3">
          <code dir="ltr" className="w-24 text-xs text-muted-foreground">
            {variant}
          </code>
          <ConfirmButton variant={variant} label={label} prompt="Are you sure?" />
        </div>
      ))}
    </div>
  );
}
