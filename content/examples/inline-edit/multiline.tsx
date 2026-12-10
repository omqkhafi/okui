import { InlineEdit } from "@/components/okui/inline-edit";

export default function InlineEditMultilineExample() {
  return (
    <div className="w-96 max-w-full">
      <InlineEdit
        multiline
        fullWidth
        label="Description"
        placeholder="Add a description"
        defaultValue="Offline-first field notes for the survey team. Drafts sync the moment a connection returns."
      />
    </div>
  );
}
