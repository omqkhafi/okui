import { Textarea } from "@/components/okui/textarea";

export default function TextareaBasicExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea aria-label="Message" placeholder="Write a reply" />
    </div>
  );
}
