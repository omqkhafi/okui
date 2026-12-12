import { Checkbox, CheckboxGroup } from "@/components/okui/checkbox";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

const topics = [
  { value: "design", label: "التصميم" },
  { value: "code", label: "البرمجة" },
  { value: "writing", label: "الكتابة" },
];

// `allValues` lets the parent checkbox be right on the server, before anything is hydrated.
export default function CheckboxGroupExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <CheckboxGroup
      onValueChange={(value) => outcome(value, "topics")} // @outcome
      aria-label="المواضيع"
      name="topics"
      defaultValue={["design"]}
      allValues={topics.map((topic) => topic.value)}
    >
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox")} // @outcome
          parent
        />
        تحديد الكل
      </Label>
      <div className="flex flex-col gap-3 ps-6">
        {topics.map((topic) => (
          <Label key={topic.value}>
            <Checkbox value={topic.value} />
            {topic.label}
          </Label>
        ))}
      </div>
    </CheckboxGroup>
  );
}
