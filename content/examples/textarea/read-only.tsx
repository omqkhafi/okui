import { Textarea } from "@/components/okui/textarea";

export default function TextareaReadOnlyExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea
        fullWidth
        aria-label="Terms"
        readOnly
        defaultValue="You can select and copy this text, but not change it."
      />
    </div>
  );
}
