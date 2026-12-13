"use client";

import * as React from "react";

import { Avatar } from "@/components/okui/avatar";
import { Badge } from "@/components/okui/badge";
import { Input } from "@/components/okui/input";
import { Loader } from "@/components/okui/loader";

const people = [
  { name: "Maya Haddad", role: "Designer", online: true },
  { name: "Mark Johnson", role: "Engineer", online: false },
  { name: "Mariam Yusuf", role: "Product manager", online: true },
  { name: "Omar Khalid", role: "Engineer", online: false },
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
        aria-label="Search people"
        placeholder="Search people, try Ma"
        value={query}
        onChange={(event) => search(event.target.value)}
      />
      <section
        aria-busy={searching}
        aria-label="Search results"
        className="flex min-h-48 flex-col rounded-(--ok-radius-surface) border border-border"
      >
        {searching ? (
          <div className="flex flex-1 items-center justify-center">
            <Loader delay={200} label="Searching people" />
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
                  {person.online ? "Online" : "Away"}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-auto p-4 text-sm text-muted-foreground">
            {query.trim() ? "No one matches that name." : "Type a name to search."}
          </p>
        )}
      </section>
    </div>
  );
}
