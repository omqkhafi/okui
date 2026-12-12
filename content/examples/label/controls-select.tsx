import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The trigger is a button, and a button can be labelled: it takes the id, and a click on the label
// presses it and opens the list. (Select also has its own SelectLabel, for a label inside the Select.)
export default function LabelControlsSelectExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Label htmlFor="select-country">Country</Label>
      <Select
        onValueChange={outcome} // @outcome
        fullWidth
        placeholder="Choose a country"
      >
        <SelectTrigger id="select-country" />
        <SelectContent>
          <SelectItem value="sa">Saudi Arabia</SelectItem>
          <SelectItem value="ae">United Arab Emirates</SelectItem>
          <SelectItem value="eg">Egypt</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
