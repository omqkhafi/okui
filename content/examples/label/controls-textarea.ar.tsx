import { Label } from "@/components/okui/label";
import { Textarea } from "@/components/okui/textarea";

// A text area is named like a text field. The label sits above it, and a click on the label puts
// the cursor in the area.
export default function LabelControlsTextareaExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="textarea-message">الرسالة</Label>
      <Textarea fullWidth id="textarea-message" placeholder="أخبرنا بما حدث" />
    </div>
  );
}
