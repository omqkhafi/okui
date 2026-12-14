import * as React from "react";

import { Button } from "@/components/okui/button";
import { AnnouncementBar, clearAnnouncementDismissal } from "@/components/okui/announcement-bar";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The close button is remembered in localStorage under `storageKey`, so the bar stays closed on the
// next visit, and a script right after the bar hides it before the first paint. Another `version` is
// a new announcement and shows again. Reload this page after closing it to see it stay closed.
export default function AnnouncementBarDismissExample() {
  const outcome = useOutcome(); // @outcome
  const [version, setVersion] = React.useState(1);
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="overflow-hidden rounded-(--ok-radius-surface) border border-border">
        <AnnouncementBar
          onOpenChange={(open, details) => outcome(open, details.source)} // @outcome
          storageKey="docs-announcement"
          version={version}
          messages={[
            {
              id: "release",
              message: "Version 3 is out. Read what changed.",
              action: { label: "Changelog", href: "#changelog" },
            },
          ]}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setVersion((current) => current + 1)}>
          Publish a new version
        </Button>
        <Button variant="ghost" onClick={() => clearAnnouncementDismissal("docs-announcement")}>
          Forget the dismissal
        </Button>
      </div>
    </div>
  );
}
