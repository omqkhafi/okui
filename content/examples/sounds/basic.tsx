import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { SoundProvider } from "@/lib/okui/sound";

// Under a SoundProvider a press, a switch and a checkbox each answer with a sound. Remove the
// provider and every one of them is silent again.
export default function SoundsBasicExample() {
  return (
    <SoundProvider>
      <div className="flex flex-wrap items-center gap-6">
        <Button>Save changes</Button>
        <Label>
          <Switch />
          Notifications
        </Label>
        <Label>
          <Checkbox />
          Remember me
        </Label>
      </div>
    </SoundProvider>
  );
}
