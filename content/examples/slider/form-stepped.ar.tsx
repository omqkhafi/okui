"use client";

import { Button } from "@/components/okui/button";
import { Slider } from "@/components/okui/slider";
import { useOutcome } from "@/docs/outcome"; // @outcome

// يُرسل الرقم باسم name، وإعادة التعيين ترجعه إلى defaultValue.
export default function SliderFormSteppedExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <form
      className="flex w-80 max-w-full flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        const data = [...new FormData(event.currentTarget)].map(
          ([name, value]) => `${name}=${value}`,
        ); // @outcome
        outcome(data.join(", "), "أُرسل"); // @outcome
      }}
    >
      <Slider
        variant="stepped"
        label="مستوى الصوت"
        aria-label="مستوى الصوت"
        name="volume"
        defaultValue={50}
        showValue
      />
      <div className="flex gap-2">
        <Button type="submit">حفظ</Button>
        <Button type="reset" variant="ghost">
          إعادة تعيين
        </Button>
      </div>
    </form>
  );
}
