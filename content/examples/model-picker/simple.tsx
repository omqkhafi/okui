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

// Providers appear in the order their first model does. A model with `disabled` is listed and cannot be chosen.
export default function ModelPickerSimpleExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Without effort</CardTitle>
        <CardDescription>
          Leave out `efforts` and the control is not drawn, for models that have no levels.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex justify-end">
        <ModelPicker models={MODELS} defaultValue="borealis-2" align="end" />
      </CardContent>
    </Card>
  );
}
