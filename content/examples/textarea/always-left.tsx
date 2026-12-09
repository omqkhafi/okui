import { Textarea } from "@/components/okui/textarea";

export default function TextareaAlwaysLeftExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea
        fullWidth
        alwaysLeft
        aria-label="Settings"
        defaultValue={`{\n  "name": "okui",\n  "rtl": true\n}`}
      />
    </div>
  );
}
