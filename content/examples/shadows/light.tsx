import { Button } from "@/components/okui/button";

// The same surfaces without and with the light. `inset-shadow-lit` is for a surface with no
// border, `inset-shadow-lit-bordered` for one that has its own. Both sit beside a `shadow-*`.
const SURFACES = [
  { title: "No border, flat", className: "bg-card shadow-md" },
  { title: "No border, lit", className: "bg-card shadow-md inset-shadow-lit" },
  { title: "Bordered, flat", className: "border border-border bg-card shadow-xs" },
  {
    title: "Bordered, lit",
    className: "border border-border bg-card shadow-xs inset-shadow-lit-bordered",
  },
] as const;

export default function ShadowsLightExample() {
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="grid w-full gap-6 sm:grid-cols-2">
        {SURFACES.map((surface) => (
          <div
            key={surface.title}
            className={`${surface.className} flex h-24 items-end rounded-(--ok-radius-surface-lg) p-4 text-sm`}
          >
            {surface.title}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button>Save</Button>
        <Button variant="secondary">Preview</Button>
        <Button variant="secondary">Cancel</Button>
      </div>
    </div>
  );
}
