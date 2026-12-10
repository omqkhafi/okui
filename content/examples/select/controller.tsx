"use client";

import { Field, FieldLabel } from "@/components/okui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  createSelectController,
} from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const controller = createSelectController();

// The controller opens, reads and changes the select from outside its tree.
export default function SelectControllerExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col gap-3">
      <Field>
        <FieldLabel>Role</FieldLabel>
        <Select
          onValueChange={outcome} // @outcome
          controller={controller}
          defaultValue="editor"
        >
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="viewer">Viewer</SelectItem>
            <SelectItem value="editor">Editor</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <div className="flex gap-2">
        <button
          type="button"
          className="rounded-md border border-border px-3 py-1.5 text-sm"
          onClick={() => controller.open()}
        >
          Open
        </button>
        <button
          type="button"
          className="rounded-md border border-border px-3 py-1.5 text-sm"
          onClick={() => controller.setValue("viewer")}
        >
          Choose viewer
        </button>
        <button
          type="button"
          className="rounded-md border border-border px-3 py-1.5 text-sm"
          onClick={() => controller.clear()}
        >
          Clear
        </button>
      </div>
    </div>
  );
}
