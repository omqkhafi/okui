"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  createPopoverController,
} from "@/components/okui/popover";

type Member = { name: string; role: string };

const roles = ["مدير", "محرر", "مشاهد"];

// One panel for a whole list. Each trigger passes its row as `payload` and connects through the same
// controller; the content reads the active row from its state. `controller.open` opens it from code.
export default function PopoverControllerExample() {
  const outcome = useOutcome(); // @outcome
  const [popover] = React.useState(() => createPopoverController<Member>());
  const [members, setMembers] = React.useState<Member[]>([
    { name: "نورة العتيبي", role: "محرر" },
    { name: "سلطان الشمري", role: "مشاهد" },
    { name: "ريم الزهراني", role: "مشاهد" },
  ]);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ul className="flex flex-col divide-y divide-border rounded-(--ok-radius-surface) border border-border">
        {members.map((member) => (
          <li key={member.name} className="flex items-center gap-3 px-3 py-2 text-sm">
            <span className="flex-1">{member.name}</span>
            <span className="text-muted-foreground">{member.role}</span>
            <PopoverTrigger
              controller={popover}
              payload={member}
              aria-label={`تعديل ${member.name}`}
              render={<Button variant="ghost" size="sm" />}
            >
              تعديل
            </PopoverTrigger>
          </li>
        ))}
      </ul>
      <Popover controller={popover}>
        <PopoverContent<Member> align="end">
          {(state) => (
            <>
              <PopoverHeader>
                <PopoverTitle>{state.payload?.name}</PopoverTitle>
                <PopoverDescription>الأدوار تحدد ما يمكنهم تغييره.</PopoverDescription>
              </PopoverHeader>
              <form
                className="flex flex-col gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  const role = String(new FormData(event.currentTarget).get("role"));
                  setMembers((list) =>
                    list.map((m) => (m.name === state.payload?.name ? { ...m, role } : m)),
                  );
                  outcome(role); // @outcome
                  popover.close();
                }}
              >
                <Field>
                  <FieldLabel>الدور</FieldLabel>
                  <select
                    key={state.payload?.name}
                    name="role"
                    defaultValue={state.payload?.role}
                    className="h-(--ok-control-md) rounded-(--ok-radius-control) border border-(--ok-edge) [--ok-edge:var(--border-strong,var(--border))] bg-background px-2 text-sm"
                  >
                    {roles.map((role) => (
                      <option key={role}>{role}</option>
                    ))}
                  </select>
                </Field>
                <PopoverFooter>
                  <PopoverClose render={<Button variant="secondary" size="sm" />}>
                    إلغاء
                  </PopoverClose>
                  <Button type="submit" size="sm">
                    حفظ
                  </Button>
                </PopoverFooter>
              </form>
            </>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
