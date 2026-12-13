"use client";

import * as React from "react";

import { Avatar } from "@/components/okui/avatar";
import { Badge } from "@/components/okui/badge";
import { Input } from "@/components/okui/input";
import { Loader } from "@/components/okui/loader";

const people = [
  { name: "مايا حداد", role: "مصممة", online: true },
  { name: "مازن جابر", role: "مهندس", online: false },
  { name: "مريم يوسف", role: "مديرة منتج", online: true },
  { name: "عمر خالد", role: "مهندس", online: false },
];

// Search as you type. The region is busy while the request is out, and its one Loader announces it.
// `delay` keeps it from flashing when the answer comes back fast.
export default function LoaderContextSearchExample() {
  const [query, setQuery] = React.useState("");
  const [searching, setSearching] = React.useState(false);
  const [results, setResults] = React.useState<typeof people>([]);

  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  function search(text: string) {
    setQuery(text);
    clearTimeout(timer.current);
    const needle = text.trim().toLowerCase();
    if (!needle) {
      setSearching(false);
      setResults([]);
      return;
    }
    setSearching(true);
    timer.current = setTimeout(() => {
      setResults(people.filter((person) => person.name.toLowerCase().includes(needle)));
      setSearching(false);
    }, 900);
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Input
        fullWidth
        type="search"
        aria-label="البحث عن أشخاص"
        placeholder="ابحث عن شخص، جرّب ما"
        value={query}
        onChange={(event) => search(event.target.value)}
      />
      <section
        aria-busy={searching}
        aria-label="نتائج البحث"
        className="flex min-h-48 flex-col rounded-(--ok-radius-surface) border border-border"
      >
        {searching ? (
          <div className="flex flex-1 items-center justify-center">
            <Loader delay={200} label="جارٍ البحث عن الأشخاص" />
          </div>
        ) : results.length > 0 ? (
          <ul className="divide-y divide-border">
            {results.map((person) => (
              <li key={person.name} className="flex items-center gap-3 p-3">
                <Avatar name={person.name} />
                <div className="flex flex-1 flex-col">
                  <span className="text-sm font-medium">{person.name}</span>
                  <span className="text-sm text-muted-foreground">{person.role}</span>
                </div>
                <Badge variant={person.online ? "success" : "secondary"}>
                  {person.online ? "متصل" : "بعيد"}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-auto p-4 text-sm text-muted-foreground">
            {query.trim() ? "لا أحد بهذا الاسم." : "اكتب اسمًا للبحث."}
          </p>
        )}
      </section>
    </div>
  );
}
