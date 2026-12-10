"use client";

import { MorphSelect } from "@/components/okui/morph-select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const fruit = ["تفاح", "مشمش", "موز", "توت أزرق", "كرز", "تين", "عنب", "ليمون", "مانجو"];
const items = fruit.map((name) => ({ value: name, label: name }));

// `searchable` is `"auto"` by default, which turns the search on above eight options. `true` and
// `false` decide for you, and `searchPlaceholder` renames the field, which is otherwise the chosen
// label and then "Search".
export default function MorphSelectSearchExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-start gap-4">
      <MorphSelect
        label="مع بحث"
        items={items}
        searchable
        searchPlaceholder="ابحث عن فاكهة"
        onValueChange={outcome} // @outcome
      />
      <MorphSelect label="بلا بحث" items={items} searchable={false} />
    </div>
  );
}
