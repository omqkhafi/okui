import { Checkbox } from "@/components/okui/checkbox";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { Textarea } from "@/components/okui/textarea";

// One label for each kind of control. A text field, an email field, a text area and a checkbox
// are named the same way: with `htmlFor` and an `id`, or by wrapping the control.
export default function LabelOverviewExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="overview-name">Full name</Label>
        <Input fullWidth id="overview-name" autoComplete="name" placeholder="Sara Johnson" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="overview-email">Email</Label>
        <Input
          fullWidth
          id="overview-email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="overview-note">Note for the courier</Label>
        <Textarea fullWidth id="overview-note" placeholder="Leave it with the neighbor" />
      </div>
      <Label>
        <Checkbox name="updates" defaultChecked />
        Send me order updates
      </Label>
    </div>
  );
}
