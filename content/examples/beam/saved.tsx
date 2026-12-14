"use client";

import { useState } from "react";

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
import { Field, FieldLabel } from "@/components/okui/field";
import { InputGroup, InputGroupInput } from "@/components/okui/input";

// One turn in green says the save went through, where the card would have flashed a fill.
export default function BeamSavedExample() {
  const [saves, setSaves] = useState(0);

  return (
    <Card className="w-full max-w-sm">
      {saves > 0 ? <Beam key={saves} once tone="success" /> : null}
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription role="status">
          {saves > 0 ? "Saved." : "Shown to your team."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel>Display name</FieldLabel>
          <InputGroup variant="soft" fullWidth>
            <InputGroupInput defaultValue="Sara Al-Harbi" />
          </InputGroup>
        </Field>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={() => setSaves(saves + 1)}>Save</Button>
      </CardFooter>
    </Card>
  );
}
