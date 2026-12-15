import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { ModelPicker, type ModelOption } from "@/components/okui/model-picker";

const MODELS: ModelOption[] = [
  {
    id: "atlas-large",
    name: "Atlas Large",
    provider: "Atlas",
    description: "The most capable, for hard problems",
    badges: ["Vision", "1M"],
  },
  {
    id: "atlas-fast",
    name: "Atlas Fast",
    provider: "Atlas",
    description: "Quick answers",
    badges: ["200K"],
  },
  {
    id: "borealis-2",
    name: "Borealis 2",
    provider: "Borealis",
    description: "Balanced for everyday work",
    badges: ["Vision"],
  },
  {
    id: "borealis-mini",
    name: "Borealis Mini",
    provider: "Borealis",
    description: "Small and cheap",
    badges: ["128K"],
  },
  {
    id: "cirrus-1",
    name: "Cirrus 1",
    provider: "Cirrus",
    description: "Not available on this plan",
    disabled: true,
  },
];

// Turn it off for as long as a reply is being written.
export default function ModelPickerDisabledExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>While it answers</CardTitle>
        <CardDescription>
          `disabled` turns the button off, such as while a reply is being written.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex justify-end">
        <ModelPicker models={MODELS} defaultValue="atlas-large" disabled align="end" />
      </CardContent>
    </Card>
  );
}
