"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Message,
  MessageActions,
  MessageBranches,
  MessageContent,
  MessageCopy,
} from "@/components/okui/message";

const VERSIONS = [
  "Convert the total once, where the value is read.",
  "Type the field as a number in the schema, so it never arrives as text.",
  "Both work. Prefer the schema: it fixes every place that reads the field.",
];

// A turn that was regenerated has versions. The arrows face the direction of reading, the first
// has no way back and the last no way on, and the position is said as "Version 2 of 3".
export default function MessageVersionsExample() {
  const [index, setIndex] = useState(0);
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Versions</CardTitle>
        <CardDescription>Move between the answers to one question.</CardDescription>
      </CardHeader>
      <CardContent>
        <Message from="assistant">
          <MessageContent>{VERSIONS[index]}</MessageContent>
          <MessageActions reveal="always">
            <MessageBranches count={VERSIONS.length} index={index} onIndexChange={setIndex} />
            <MessageCopy text={VERSIONS[index] ?? ""} />
          </MessageActions>
        </Message>
      </CardContent>
    </Card>
  );
}
