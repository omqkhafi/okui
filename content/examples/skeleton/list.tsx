"use client";

import * as React from "react";

import { Avatar } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import { Separator } from "@/components/okui/separator";
import { SkeletonRegion } from "@/components/okui/skeleton-region";

const people = [
  { name: "Omar Khalid", note: "Approved the release notes." },
  { name: "Nora Saleh", note: "Asked for the step names on the progress bar." },
  { name: "Yusuf Haddad", note: "Merged the onboarding changes." },
];

// `count` repeats the placeholder for a list. Each row has an avatar and two lines, like the real
// rows, so the height that eases at the end is only the difference in the text.
export default function SkeletonListExample() {
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Button
        size="sm"
        variant="secondary"
        className="self-start"
        disabled={loading}
        onClick={() => setLoading(true)}
      >
        Reload
      </Button>
      <SkeletonRegion avatar lines={2} count={3} loading={loading} label="Loading the activity">
        <ul className="flex flex-col gap-4">
          {people.map((person, index) => (
            <React.Fragment key={person.name}>
              {index > 0 ? <Separator /> : null}
              <li className="flex items-start gap-3">
                <Avatar name={person.name} size="lg" />
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{person.name}</span>
                  <span className="text-sm text-muted-foreground">{person.note}</span>
                </div>
              </li>
            </React.Fragment>
          ))}
        </ul>
      </SkeletonRegion>
    </div>
  );
}
