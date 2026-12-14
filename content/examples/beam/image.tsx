"use client";

import { useEffect, useRef, useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { ImageIcon } from "@/lib/okui/icons/image";
import { MagicWandIcon } from "@/lib/okui/icons/magic-wand";

// Dots while the picture is being made, the way an image comes in grain first.
export default function BeamImageExample() {
  const [busy, setBusy] = useState(false);
  const [made, setMade] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const generate = () => {
    if (busy) return;
    setBusy(true);
    timer.current = setTimeout(() => {
      setBusy(false);
      setMade((value) => value + 1);
    }, 4000);
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Image</CardTitle>
        <CardDescription role="status">
          {busy ? "Painting…" : made > 0 ? "The image is ready." : "A quiet harbor at dawn."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          className="relative grid h-48 place-items-center rounded-(--ok-radius-control) bg-muted/50 text-muted-foreground"
          style={
            made > 0 && !busy
              ? {
                  background: `linear-gradient(135deg, oklch(0.82 0.1 ${made * 70}), oklch(0.6 0.14 ${made * 70 + 60}))`,
                }
              : undefined
          }
        >
          <Beam texture="dither" active={busy} finish="wave" />
          {made === 0 || busy ? <Icon icon={ImageIcon} className="size-8" /> : null}
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button disabled={busy} focusableWhenDisabled onClick={generate}>
          <Icon icon={MagicWandIcon} />
          Generate
        </Button>
      </CardFooter>
    </Card>
  );
}
