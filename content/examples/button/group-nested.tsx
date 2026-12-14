"use client";

import { useState } from "react";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ArrowUpIcon } from "@/lib/okui/icons/arrow-up";
import { RedoIcon } from "@/lib/okui/icons/redo";
import { RotateLeftIcon } from "@/lib/okui/icons/rotate-left";
import { RotateRightIcon } from "@/lib/okui/icons/rotate-right";
import { UndoIcon } from "@/lib/okui/icons/undo";

export default function ButtonGroupNestedExample() {
  const [history, setHistory] = useState([0]);
  const [at, setAt] = useState(0);
  const angle = history[at]!;

  const turn = (by: number) => {
    setHistory([...history.slice(0, at + 1), angle + by]);
    setAt(at + 1);
  };

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
      <div className="flex size-32 items-center justify-center rounded-(--ok-radius-surface) bg-muted">
        <span
          className="transition-transform duration-200 ease-(--ok-ease-out) motion-reduce:transition-none"
          style={{ transform: `rotate(${angle}deg)` }}
        >
          <Icon icon={ArrowUpIcon} className="size-16" />
        </span>
      </div>
      <p role="status" className="text-sm tabular-nums text-muted-foreground">
        Turned {angle}°
      </p>
      <ButtonGroup aria-label="Picture">
        <ButtonGroup aria-label="History">
          <Button
            variant="secondary"
            size="icon"
            aria-label="Undo"
            disabled={at === 0}
            focusableWhenDisabled
            onClick={() => setAt(at - 1)}
          >
            <Icon icon={UndoIcon} />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            aria-label="Redo"
            disabled={at === history.length - 1}
            focusableWhenDisabled
            onClick={() => setAt(at + 1)}
          >
            <Icon icon={RedoIcon} />
          </Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Rotate">
          <Button
            variant="secondary"
            size="icon"
            aria-label="Rotate left"
            onClick={() => turn(-90)}
          >
            <Icon icon={RotateLeftIcon} />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            aria-label="Rotate right"
            onClick={() => turn(90)}
          >
            <Icon icon={RotateRightIcon} />
          </Button>
        </ButtonGroup>
      </ButtonGroup>
    </div>
  );
}
