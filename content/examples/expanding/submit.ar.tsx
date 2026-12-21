"use client";

import { useState } from "react";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// بلا `items` يكون حقلًا متمددًا عاديًا. يُستدعى `onSearch` بالنص بعد قصّ فراغاته عند Enter وعند
// الضغط على العدسة، ومع `debounce` حين تتوقف الكتابة. و`loading` يُظهر المؤشر أثناء البحث.
export default function SearchInputSubmitExample() {
  const outcome = useOutcome(); // @outcome
  const [loading, setLoading] = useState(false);
  return (
    <ExpandingInput>
      <SearchInput
        aria-label="ابحث في الأرشيف"
        loading={loading}
        debounce={400}
        onSearch={(query) => {
          outcome(query); // @outcome
          setLoading(true);
          setTimeout(() => setLoading(false), 600);
        }}
      />
    </ExpandingInput>
  );
}
