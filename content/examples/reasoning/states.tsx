import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Reasoning } from "@/components/okui/reasoning";

// Nothing opens before there is text. A reader who opens or folds a line keeps their choice.
export default function ReasoningStatesExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>The states</CardTitle>
        <CardDescription>
          What the line shows at each step, with the reader's choice kept.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {[
          ["No text yet", <Reasoning key="a" running />],
          [
            "Thinking, with text",
            <Reasoning key="b" running>
              Comparing the two options against what the page needs.
            </Reasoning>,
          ],
          [
            "Done, with the time",
            <Reasoning key="c" duration={12}>
              Comparing the two options against what the page needs.
            </Reasoning>,
          ],
          [
            "Done, a long time",
            <Reasoning key="d" duration={75}>
              Comparing the two options against what the page needs.
            </Reasoning>,
          ],
          [
            "Done, no time",
            <Reasoning key="e">Comparing the two options against what the page needs.</Reasoning>,
          ],
        ].map(([label, node]) => (
          <div key={String(label)} className="flex flex-col gap-1">
            <p className="text-xs text-muted-foreground">{label}</p>
            {node}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
