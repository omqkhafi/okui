"use client";

import { useState } from "react";

import { ExpandingSearch } from "@/components/okui/expanding-search";
import { useOutcome } from "@/docs/outcome"; // @outcome

// بلا `items` يكون حقلًا متمددًا عاديًا. يُستدعى `onSearch` بالنص بعد قصّ فراغاته عند Enter وعند
// الضغط على العدسة، ومع `debounce` حين تتوقف الكتابة. و`loading` يُظهر المؤشر أثناء البحث.
export default function ExpandingSearchSubmitExample() {
  const outcome = useOutcome(); // @outcome
  const [loading, setLoading] = useState(false);
  return (
    <ExpandingSearch
      label="ابحث في الأرشيف"
      loading={loading}
      debounce={400}
      onSearch={(query) => {
        outcome(query); // @outcome
        setLoading(true);
        setTimeout(() => setLoading(false), 600);
      }}
    />
  );
}
