"use client";

import { useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Suggestion, Suggestions } from "@/components/okui/suggestions";

// `children` is the label; `suggestion` is what `onSelect` receives.
export default function SuggestionsLabelsExample() {
  const [sent, setSent] = useState("Press a suggestion");
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>A shorter label</CardTitle>
        <CardDescription>
          A button can say less than the message it sends. The whole prompt is its title.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Suggestions onSelect={setSent}>
          <Suggestion suggestion="Write release notes for the changes since the last tag, grouped by area.">
            Release notes
          </Suggestion>
          <Suggestion suggestion="Read the diff and list any bugs you can find, with the line each is on.">
            Find bugs
          </Suggestion>
          <Suggestion suggestion="Explain this code as if I had never seen the project.">
            Explain
          </Suggestion>
        </Suggestions>
      </CardContent>
      <CardFooter>
        <p className="text-sm text-muted-foreground" dir="auto" aria-live="polite">
          {sent}
        </p>
      </CardFooter>
    </Card>
  );
}
