import { InlineEdit } from "@/components/okui/inline-edit";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InlineEditControlsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <InlineEdit
      controls
      submitOnBlur={false}
      label="Project name"
      defaultValue="Atlas web app"
      onValueChange={outcome} // @outcome
    />
  );
}
