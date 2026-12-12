import { InputGroup, InputGroupAddon, InputGroupText } from "@/components/okui/input";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputGroupTextareaHeaderExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <InputGroup fullWidth>
        <InputGroupAddon align="block-start">
          <InputGroupText>Message</InputGroupText>
        </InputGroupAddon>
        <Textarea
          onValueChange={outcome} // @outcome
          fullWidth
          aria-label="Message"
          placeholder="Write a reply"
        />
      </InputGroup>
    </div>
  );
}
