import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const CITIES = [
  "Cairo",
  "Dubai",
  "Doha",
  "Amman",
  "Muscat",
  "Riyadh",
  "Manama",
  "Kuwait City",
  "Beirut",
  "Baghdad",
];

// Stands in for a request. The signal aborts it when a newer text arrives.
function searchCities(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      const needle = query.trim().toLowerCase();
      resolve(CITIES.filter((city) => city.toLowerCase().includes(needle)));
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
      <FieldLabel>Cities</FieldLabel>
      <TagInput
        loadSuggestions={searchCities}
        onValueChange={outcome} // @outcome
        placeholder="Search cities"
      />
    </Field>
  );
}
