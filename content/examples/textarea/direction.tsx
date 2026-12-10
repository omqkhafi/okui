import { Label } from "@/components/okui/label";
import { Textarea } from "@/components/okui/textarea";

// The direction follows the first strong letter typed. An explicit `dir` overrides it.
export default function TextareaDirectionExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="textarea-direction-arabic">Arabic text, direction auto</Label>
        <Textarea
          fullWidth
          id="textarea-direction-arabic"
          defaultValue="أهلًا بكم في مكتبة أوكي للواجهات."
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="textarea-direction-english">English text, direction auto</Label>
        <Textarea
          fullWidth
          id="textarea-direction-english"
          defaultValue="Welcome to the OKUI interface library."
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="textarea-direction-forced">Arabic text, dir set to ltr</Label>
        <Textarea
          fullWidth
          id="textarea-direction-forced"
          dir="ltr"
          defaultValue="أهلًا بكم في مكتبة أوكي للواجهات."
        />
      </div>
    </div>
  );
}
