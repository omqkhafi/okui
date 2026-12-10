"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/okui/menu";

const shapes = ["sharp", "rounded", "pill"] as const;

// The popup and its rows take their corners from `--ok-radius-surface`, and a row's corner is the
// popup's minus its padding, so `data-ok-shape` on a container reshapes them together.
export default function MenuPresetsExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {shapes.map((shape) => (
        <div key={shape} data-ok-shape={shape}>
          <Menu>
            <MenuTrigger render={<Button variant="outline" />}>{shape}</MenuTrigger>
            <MenuContent>
              <MenuItem value="rename">Rename</MenuItem>
              <MenuItem value="duplicate">Duplicate</MenuItem>
              <MenuSeparator />
              <MenuItem value="delete" destructive>
                Delete
              </MenuItem>
            </MenuContent>
          </Menu>
        </div>
      ))}
    </div>
  );
}
