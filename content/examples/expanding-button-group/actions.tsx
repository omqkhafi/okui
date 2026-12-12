"use client";

import { Archive02Icon, Download01Icon, Upload01Icon } from "@hugeicons/core-free-icons";

import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";
import { useOutcome } from "@/docs/outcome"; // @outcome

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// `onSelect` can return a promise: the button is busy until it settles, and presses meanwhile are
// ignored. Resolve with `false`, or reject, and there is no confirmation: Upload fails here.
export default function ExpandingButtonGroupActionsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ExpandingButtonGroup
      aria-label="File actions"
      defaultExpanded="download"
      confirmDuration={1800}
      items={[
        {
          id: "download",
          label: "Download",
          doneLabel: "Downloaded",
          icon: <Icon icon={Download01Icon} />,
          onSelect: async () => {
            await wait(900);
            outcome("download", "Result"); // @outcome
          },
        },
        {
          id: "upload",
          label: "Upload",
          doneLabel: "Uploaded",
          icon: <Icon icon={Upload01Icon} />,
          onSelect: async () => {
            await wait(900);
            outcome("upload failed", "Result"); // @outcome
            return false;
          },
        },
        {
          id: "archive",
          label: "Archive",
          doneLabel: "Archived",
          icon: <Icon icon={Archive02Icon} />,
          onSelect: () => outcome("archive", "Result"), // @outcome
        },
      ]}
    />
  );
}
