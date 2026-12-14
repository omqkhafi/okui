"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import {
  createMenuController,
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/okui/menu";
import { MoreHorizontalIcon } from "@/lib/okui/icons/more-horizontal";
import { useOutcome } from "@/docs/outcome"; // @outcome

type File = { name: string; size: string };

const files: File[] = [
  { name: "خطة العمل.pdf", size: "2.4 MB" },
  { name: "الميزانية.xlsx", size: "860 KB" },
  { name: "صورة الفريق.jpg", size: "5.1 MB" },
];

// One menu for a whole list. Each trigger passes its row as `payload` and connects through the same
// controller; the content reads the active row from its state. `controller.open` opens it from
// code and resolves, with the reason, once it closes.
export default function MenuControllerExample() {
  const outcome = useOutcome(); // @outcome
  const [menu] = React.useState(() => createMenuController<File>());
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ul className="flex flex-col divide-y divide-border rounded-(--ok-radius-surface) border border-border">
        {files.map((file) => (
          <li key={file.name} className="flex items-center gap-3 py-1.5 ps-3 pe-1.5 text-sm">
            <span className="flex-1">{file.name}</span>
            <span className="text-muted-foreground" dir="ltr">
              {file.size}
            </span>
            <MenuTrigger
              controller={menu}
              payload={file}
              aria-label={`إجراءات ${file.name}`}
              render={<Button variant="ghost" size="icon-sm" />}
            >
              <Icon icon={MoreHorizontalIcon} />
            </MenuTrigger>
          </li>
        ))}
      </ul>
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        onClick={async (event) => {
          const result = await menu.open({ payload: files[0], anchor: event.currentTarget });
          outcome(result.reason); // @outcome
        }}
      >
        افتح قائمة الملف الأول من الكود
      </Button>
      <Menu
        controller={menu}
        onAction={(action) => outcome(`${action} ${menu.getPayload()?.name}`)} // @outcome
      >
        <MenuContent<File> align="end">
          {(state) => (
            <>
              <MenuGroup>
                <MenuGroupLabel>{state.payload?.name}</MenuGroupLabel>
                <MenuItem value="open">فتح</MenuItem>
                <MenuItem value="rename">إعادة التسمية</MenuItem>
                <MenuItem value="duplicate">تكرار</MenuItem>
              </MenuGroup>
              <MenuSeparator />
              <MenuItem value="delete" destructive>
                حذف
              </MenuItem>
            </>
          )}
        </MenuContent>
      </Menu>
    </div>
  );
}
