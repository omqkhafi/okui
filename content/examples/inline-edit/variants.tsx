import { InlineEdit } from "@/components/okui/inline-edit";

export default function InlineEditVariantsExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <InlineEdit variant="outline" label="Outline" defaultValue="Atlas web app" />
      <InlineEdit variant="soft" label="Soft" defaultValue="Atlas web app" />
      <InlineEdit variant="bare" label="Bare" defaultValue="Atlas web app" />
    </div>
  );
}
