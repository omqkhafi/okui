import { Slider } from "@/components/okui/slider";
import { useOutcome } from "@/docs/outcome"; // @outcome

// يعمل onValueCommit مرة واحدة عند انتهاء التفاعل؛ وفي المسطرة بعد أن يستقر زخمها.
export default function SliderCommitBubbleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="bubble"
        aria-label="السطوع"
        defaultValue={50}
        showValue
        onValueCommit={(value) => outcome(value, "حُفظ")} // @outcome
      />
    </div>
  );
}
