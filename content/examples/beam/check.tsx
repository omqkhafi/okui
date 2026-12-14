"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { Field, FieldLabel } from "@/components/okui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/okui/input";

// One turn in red or green answers the check, and the words under the field say why.
export default function BeamCheckExample() {
  const [code, setCode] = useState("");
  const [tried, setTried] = useState({ round: 0, right: false });

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Join a team</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Field>
          <FieldLabel>Invite code</FieldLabel>
          <InputGroup variant="soft" fullWidth>
            <InputGroupInput
              dir="ltr"
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
            <InputGroupAddon align="inline-end">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setTried({ round: tried.round + 1, right: code === "OKUI" })}
              >
                Check
              </Button>
            </InputGroupAddon>
            {tried.round > 0 ? (
              <Beam key={tried.round} once tone={tried.right ? "success" : "destructive"} />
            ) : null}
          </InputGroup>
        </Field>
        <p role="status" className="text-sm text-muted-foreground">
          {tried.round === 0
            ? "Try OKUI."
            : tried.right
              ? "The code is right."
              : "The code is not known."}
        </p>
      </CardContent>
    </Card>
  );
}
