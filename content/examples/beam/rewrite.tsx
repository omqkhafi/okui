"use client";

import { useEffect, useRef, useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { Field, FieldLabel } from "@/components/okui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/okui/input";
import { Icon } from "@/components/okui/icon";
import { MagicWandIcon } from "@/lib/okui/icons/magic-wand";

const DRAFTS = [
  "We fixed the slow search.",
  "Search now answers at once.",
  "Faster search, from the first letter.",
];

// The whole edge while the text is being written, then a wave as it lands.
export default function BeamRewriteExample() {
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState(0);
  const [text, setText] = useState(DRAFTS[0]!);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const rewrite = () => {
    setBusy(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const next = (draft + 1) % DRAFTS.length;
      setDraft(next);
      setText(DRAFTS[next]!);
      setBusy(false);
    }, 3000);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Announcement</CardTitle>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel>Headline</FieldLabel>
          <InputGroup variant="soft" fullWidth size="xl">
            <InputGroupInput value={text} onChange={(event) => setText(event.target.value)} />
            <InputGroupAddon align="inline-end">
              <Button
                size="sm"
                variant="ghost"
                disabled={busy}
                focusableWhenDisabled
                onClick={rewrite}
              >
                <Icon icon={MagicWandIcon} />
                Rewrite
              </Button>
            </InputGroupAddon>
            <Beam active={busy} finish="wave" />
          </InputGroup>
        </Field>
      </CardContent>
    </Card>
  );
}
