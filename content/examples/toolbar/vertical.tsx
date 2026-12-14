"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/okui/toolbar";
import { CursorIcon } from "@/lib/okui/icons/cursor";
import { EditIcon } from "@/lib/okui/icons/edit";
import { SquareIcon } from "@/lib/okui/icons/square";
import { TextIcon } from "@/lib/okui/icons/text";
import { TrashIcon } from "@/lib/okui/icons/trash";
import { useOutcome } from "@/docs/outcome"; // @outcome

const TOOLS = [
  { value: "select", label: "Select", icon: CursorIcon },
  { value: "draw", label: "Draw", icon: EditIcon },
  { value: "shape", label: "Shape", icon: SquareIcon },
  { value: "text", label: "Text", icon: TextIcon },
];

type Item = { id: number; tool: string; change?: "added" | "removed" };

// `orientation="vertical"` moves with Up and Down, like a canvas tool palette, and turns the
// separators to run across the bar. Give the toggle group the same orientation.
export default function ToolbarVerticalExample() {
  const outcome = useOutcome(); // @outcome
  const [tool, setTool] = useState("shape");
  const [items, setItems] = useState<Item[]>([{ id: 1, tool: "shape" }]);
  const [picked, setPicked] = useState<string[]>([]);
  const next = useRef(1);
  const current = TOOLS.find((t) => t.value === tool)!;

  const add = () => {
    const id = ++next.current;
    setItems((list) => [...list, { id, tool, change: "added" }]);
    setTimeout(
      () => setItems((list) => list.map((i) => (i.id === id ? { id, tool: i.tool } : i))),
      2000,
    );
  };
  const remove = () => {
    const id = Number(picked[0]);
    setPicked([]);
    setItems((list) => list.map((i) => (i.id === id ? { ...i, change: "removed" } : i)));
    setTimeout(() => setItems((list) => list.filter((i) => i.id !== id)), 1600);
  };

  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex items-start gap-3">
        <Toolbar orientation="vertical" aria-label="Canvas tools">
          <ToolbarToggleGroup
            orientation="vertical"
            deselectable={false}
            aria-label="Tool"
            value={[tool]}
            onValueChange={(value) => {
              setTool(value[0]!);
              outcome(value[0], "Tool"); // @outcome
            }}
          >
            {TOOLS.map((t) => (
              <ToolbarToggleItem key={t.value} value={t.value} aria-label={t.label}>
                <Icon icon={t.icon} />
              </ToolbarToggleItem>
            ))}
          </ToolbarToggleGroup>
          <ToolbarSeparator />
          <ToolbarButton
            icon
            variant="destructive"
            aria-label="Delete the selection"
            disabled={!picked.length}
            onClick={remove}
          >
            <Icon icon={TrashIcon} />
          </ToolbarButton>
        </Toolbar>
        <div className="flex min-h-64 flex-1 flex-col items-center justify-between gap-3 self-stretch rounded-(--ok-radius-control) bg-muted p-3">
          <ToggleGroup
            aria-label="Canvas"
            className="flex-wrap justify-center"
            value={picked}
            onValueChange={setPicked}
          >
            {items.map((item) => (
              <ToggleGroupItem
                key={item.id}
                value={String(item.id)}
                className={
                  item.change === "added"
                    ? "bg-success/15"
                    : item.change === "removed"
                      ? "bg-destructive/15 line-through"
                      : "bg-card"
                }
              >
                <Icon icon={TOOLS.find((t) => t.value === item.tool)!.icon} />
                {item.id}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Button size="sm" variant="ghost" disabled={tool === "select"} onClick={add}>
            {tool === "select" ? "Press an item to select it" : `Add: ${current.label}`}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
