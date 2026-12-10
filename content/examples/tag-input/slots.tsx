import { Mail01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";

export default function TagInputSlotsExample() {
  return (
    <Field>
      <FieldLabel>Recipients</FieldLabel>
      <TagInput
        startContent={<Icon icon={Mail01Icon} className="size-4" />}
        endContent={<span className="px-1 text-xs text-muted-foreground">Cc</span>}
        placeholder="Add an address"
      />
    </Field>
  );
}
