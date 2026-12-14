import { Button } from "@/components/okui/button";

const SIZES = [
  { size: "xs", label: "Filter" },
  { size: "sm", label: "Reply" },
  { size: "default", label: "Save" },
  { size: "lg", label: "Continue" },
  { size: "xl", label: "Create account" },
  { size: "2xl", label: "Get started" },
] as const;

export default function ButtonUseSizesExample() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-4">
      {SIZES.map(({ size, label }) => (
        <figure key={size} className="flex flex-col items-center gap-2">
          <Button size={size}>{label}</Button>
          <figcaption>
            <code dir="ltr" className="text-xs text-muted-foreground">
              {size}
            </code>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
