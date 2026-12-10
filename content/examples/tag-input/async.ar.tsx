import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const CITIES = [
  "القاهرة",
  "دبي",
  "الدوحة",
  "عمّان",
  "مسقط",
  "الرياض",
  "المنامة",
  "مدينة الكويت",
  "بيروت",
  "بغداد",
];

// Stands in for a request. The signal aborts it when a newer text arrives.
function searchCities(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      const needle = query.trim();
      resolve(CITIES.filter((city) => city.includes(needle)));
    }, 400);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

export default function TagInputAsyncExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>المدن</FieldLabel>
      <TagInput
        loadSuggestions={searchCities}
        onValueChange={outcome} // @outcome
        placeholder="ابحث عن مدينة"
      />
    </Field>
  );
}
