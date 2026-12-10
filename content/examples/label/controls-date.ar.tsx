import { DatePicker } from "@/components/okui/date-picker";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";

// A date field takes the id like any input. A date picker is a group of parts, so it is named
// with aria-labelledby: the label gets an id, and the picker points at it.
export default function LabelControlsDateExample() {
  return (
    <div className="grid w-full max-w-md gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-2">
        <Label htmlFor="date-birth">تاريخ الميلاد</Label>
        <Input fullWidth id="date-birth" type="date" autoComplete="bday" />
      </div>
      <div className="flex flex-col gap-2">
        <Label id="date-arrival-label">تاريخ الوصول</Label>
        <DatePicker aria-labelledby="date-arrival-label" />
      </div>
    </div>
  );
}
