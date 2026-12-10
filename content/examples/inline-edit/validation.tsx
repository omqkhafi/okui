import { InlineEdit } from "@/components/okui/inline-edit";
import { useOutcome } from "@/docs/outcome"; // @outcome

const TAKEN = ["Atlas", "Orbit"];

export default function InlineEditValidationExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <InlineEdit
      required
      minLength={3}
      label="Project name"
      defaultValue="Atlas web app"
      validate={(next) => (TAKEN.includes(next) ? "A project with this name already exists" : null)}
      onValueChange={outcome} // @outcome
    />
  );
}
