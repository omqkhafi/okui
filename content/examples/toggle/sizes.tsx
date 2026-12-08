import { Toggle } from "@/components/okui/toggle";

// The heights are the Button's: 28, 32 and 36 px.
export default function ToggleSizesExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle variant="outline" size="sm">
        Small
      </Toggle>
      <Toggle variant="outline">Default</Toggle>
      <Toggle variant="outline" size="lg">
        Large
      </Toggle>
    </div>
  );
}
