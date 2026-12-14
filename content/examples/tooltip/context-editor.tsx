"use client";

import { registerShortcut } from "@ui-sdk/core/shortcuts";
import * as React from "react";

import { Badge } from "@/components/okui/badge";
import { Button, ButtonGroup } from "@/components/okui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { Textarea } from "@/components/okui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "@/components/okui/tooltip";
import { LinkIcon } from "@/lib/okui/icons/link";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { useOutcome } from "@/docs/outcome"; // @outcome

type Format = "bold" | "italic" | "link";

const tools = [
  { id: "bold", icon: TextBoldIcon, label: "Bold", shortcut: "mod+b" },
  { id: "italic", icon: TextItalicIcon, label: "Italic", shortcut: "mod+i" },
  { id: "link", icon: LinkIcon, label: "Link", shortcut: "mod+k" },
] as const;

// A post editor. The toolbar buttons are icon-only, so their tooltips name them (`type="label"`)
// and show the keys, which `registerShortcut` binds. Publish is disabled until there is a title,
// stays focusable, and its tooltip says what is missing; once there is a title the tooltip is off.
export default function TooltipContextEditorExample() {
  const outcome = useOutcome(); // @outcome
  const [title, setTitle] = React.useState("");
  const [active, setActive] = React.useState<Format[]>([]);

  const toggle = React.useCallback((id: Format) => {
    setActive((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }, []);

  React.useEffect(() => {
    const off = tools.map((tool) => registerShortcut(tool.shortcut, () => toggle(tool.id)));
    return () => off.forEach((dispose) => dispose());
  }, [toggle]);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <Input
          fullWidth
          aria-label="Post title"
          placeholder="Post title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <ButtonGroup aria-label="Formatting">
          {tools.map((tool) => (
            <Tooltip key={tool.id} type="label" shortcut={tool.shortcut}>
              <TooltipTrigger
                render={
                  <Button
                    size="icon"
                    variant={active.includes(tool.id) ? "secondary" : "secondary"}
                    aria-pressed={active.includes(tool.id)}
                    onClick={() => toggle(tool.id)}
                  />
                }
              >
                <Icon icon={tool.icon} />
              </TooltipTrigger>
              <TooltipContent>
                {tool.label}
                <TooltipShortcut />
              </TooltipContent>
            </Tooltip>
          ))}
        </ButtonGroup>
        <Textarea
          onValueChange={outcome} // @outcome
          fullWidth
          aria-label="Post body"
          placeholder="Write something"
        />
      </CardContent>
      <CardFooter className="justify-between">
        <Badge variant="secondary">Draft</Badge>
        <Tooltip disabled={title.trim() !== ""}>
          <TooltipTrigger render={<Button disabled={title.trim() === ""} focusableWhenDisabled />}>
            Publish
          </TooltipTrigger>
          <TooltipContent>Add a title to publish</TooltipContent>
        </Tooltip>
      </CardFooter>
    </Card>
  );
}
