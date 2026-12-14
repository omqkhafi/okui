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
export default function BeamSavedArExample() {
  const [saves, setSaves] = useState(0);

  return (
    <Card className="w-full max-w-sm">
      {saves > 0 ? <Beam key={saves} once tone="success" /> : null}
      <CardHeader>
        <CardTitle>الملف الشخصي</CardTitle>
        <CardDescription role="status">{saves > 0 ? "حُفظ." : "يظهر لفريقك."}</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel>الاسم الظاهر</FieldLabel>
          <InputGroup variant="soft" fullWidth>
            <InputGroupInput defaultValue="سارة الحربي" />
          </InputGroup>
        </Field>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={() => setSaves(saves + 1)}>احفظ</Button>
      </CardFooter>
    </Card>
  );
}
