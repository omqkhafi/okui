import { InputGroup, InputGroupAddon, InputGroupText } from "@/components/okui/input";
import { Textarea } from "@/components/okui/textarea";

export default function InputGroupTextareaHeaderExample() {
  return (
    <div className="w-full max-w-sm">
      <InputGroup fullWidth>
        <InputGroupAddon align="block-start">
          <InputGroupText>الرسالة</InputGroupText>
        </InputGroupAddon>
        <Textarea fullWidth aria-label="الرسالة" placeholder="اكتب ردًا" />
      </InputGroup>
    </div>
  );
}
