"use client";

import { MorphSelect } from "@/components/okui/morph-select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const fruit = [
  "Apple",
  "Apricot",
  "Banana",
  "Blueberry",
  "Cherry",
  "Fig",
  "Grape",
  "Lemon",
  "Mango",
];
const items = fruit.map((name) => ({ value: name.toLowerCase(), label: name }));

// `searchable` is `"auto"` by default, which turns the search on above eight options. `true` and
// `false` decide for you, and `searchPlaceholder` renames the field, which is otherwise the chosen
// label and then "Search".
export default function MorphSelectSearchExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-start gap-4">
      <MorphSelect
        label="Searchable"
        items={items}
        searchable
        searchPlaceholder="Find a fruit"
        onValueChange={outcome} // @outcome
      />
      <MorphSelect label="Not searchable" items={items} searchable={false} />
    </div>
  );
}
