import { Textarea } from "@/components/okui/textarea";

export default function TextareaInvalidExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea fullWidth aria-label="Review" aria-invalid="true" defaultValue="Great." />
    </div>
  );
}
