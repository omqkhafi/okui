import { Button } from "@/components/okui/button";
import { Input } from "@/components/okui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { FieldLookProvider } from "@/hooks/okui/use-field-look";

export default function InputMixLooksExample() {
  return (
    <FieldLookProvider variant="soft">
      <div className="flex w-full max-w-xs flex-col gap-3">
        <Input fullWidth aria-label="Name" placeholder="Soft, from the page" />
        <Input fullWidth variant="bare" aria-label="Nickname" placeholder="Bare, its own" />
        <Select variant="outline" placeholder="Outline, and so is its list">
          <SelectTrigger aria-label="City" />
          <SelectContent>
            <SelectItem value="riyadh">Riyadh</SelectItem>
            <SelectItem value="jeddah">Jeddah</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex gap-2">
          <Button variant="outline">Soft, from the page</Button>
          <Button variant="outline" look="bare">
            Bare, its own
          </Button>
        </div>
      </div>
    </FieldLookProvider>
  );
}
