"use client";

import { SplitButton, type SplitButtonProps } from "@/components/okui/split-button";
import { Toaster, useToaster } from "@/components/okui/toast";

const ITEMS = ["Export as CSV", "Export as PDF"];

const LOOKS: { code: string; props: Pick<SplitButtonProps, "variant" | "size" | "fullWidth"> }[] = [
  { code: 'size="sm"', props: { size: "sm" } },
  { code: "default", props: {} },
  { code: 'variant="secondary"', props: { variant: "secondary" } },
  { code: 'size="lg" variant="secondary"', props: { size: "lg", variant: "secondary" } },
  { code: "fullWidth", props: { fullWidth: true } },
];

// Both halves take the variant and the size. A file leaves the page, so a toast says it was made.
export default function SplitButtonVariantsExample() {
  const toast = useToaster();
  const exported = (format: string) => toast.success("Export ready", { description: format });

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
        {LOOKS.map(({ code, props }) => (
          <figure key={code} className="flex flex-col gap-2 last:sm:col-span-2">
            <div className="flex min-h-20 items-center justify-center rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
              <SplitButton
                {...props}
                items={ITEMS}
                onAction={exported}
                onClick={() => exported("Export as CSV")}
              >
                Export
              </SplitButton>
            </div>
            <figcaption className="text-center">
              <code dir="ltr" className="text-xs text-muted-foreground">
                {code}
              </code>
            </figcaption>
          </figure>
        ))}
      </div>
      <Toaster toaster={toast} />
    </div>
  );
}
