import { InlineEdit } from "@/components/okui/inline-edit";

export default function InlineEditStatesExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <InlineEdit readOnly label="Read only" defaultValue="Atlas web app" />
      <InlineEdit disabled label="Disabled" defaultValue="Atlas web app" />
      <InlineEdit label="Empty" placeholder="Add a name" defaultValue="" />
    </div>
  );
}
