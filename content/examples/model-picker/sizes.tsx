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

// `size` is a control size, 28px by default. The rows of the list follow it.
export default function ModelPickerSizesExample() {
  return (
    <div className="flex flex-wrap items-start gap-3">
      {(["xs", "sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
        <ModelPicker key={size} models={MODELS} defaultValue="atlas-fast" size={size} />
      ))}
    </div>
  );
}
