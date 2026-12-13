import { Button } from "@/components/okui/button";
import { Input } from "@/components/okui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { FieldLookProvider } from "@/hooks/okui/use-field-look";

export default function InputMixLooksExample() {
  return (
    <FieldLookProvider variant="soft">
      <div className="flex w-full max-w-xs flex-col gap-3">
        <Input fullWidth aria-label="الاسم" placeholder="ناعم، من الصفحة" />
        <Input fullWidth variant="bare" aria-label="اللقب" placeholder="مجرّد، شكله الخاص" />
        <Select variant="outline" placeholder="محدّد، وقائمته كذلك">
          <SelectTrigger aria-label="المدينة" />
          <SelectContent>
            <SelectItem value="riyadh">الرياض</SelectItem>
            <SelectItem value="jeddah">جدة</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex gap-2">
          <Button variant="outline">ناعم، من الصفحة</Button>
          <Button variant="outline" look="bare">
            مجرّد، شكله الخاص
          </Button>
        </div>
      </div>
    </FieldLookProvider>
  );
}
