import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { SoundProvider } from "@/lib/okui/sound";

// `sounds` changes what an event plays: a sound by name, a pair for a switch turned on and off, or
// false to silence it. A press is a pop here, a switch is a coin and a drop, and a checkbox shares the coin and the drop.
export default function SoundsCustomMapExample() {
  return (
    <SoundProvider sounds={{ press: "pop", toggle: { on: "coin", off: "drop" } }}>
      <div className="flex flex-wrap items-center gap-6">
        <Button variant="secondary">أضف إلى السلة</Button>
        <Label>
          <Switch />
          تجديد تلقائي
        </Label>
        <Label>
          <Checkbox />
          تغليف هدية
        </Label>
      </div>
    </SoundProvider>
  );
}
