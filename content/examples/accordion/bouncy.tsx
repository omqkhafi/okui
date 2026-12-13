import { Accordion } from "@/components/okui/accordion";
import { Icon } from "@/components/okui/icon";
import { CalendarIcon } from "@/lib/okui/icons/calendar";
import { FileIcon } from "@/lib/okui/icons/file";
import { PackageCheckIcon } from "@/lib/okui/icons/package-check";
import { ShieldCheckIcon } from "@/lib/okui/icons/shield-check";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The weighted, bouncy list: one section open at a time, a card for each, the open one filled, and a
// heavy spring that rocks the sections below it as the height travels. It is `variant="cards"` with
// `motion="bouncy"`, and `items` writes it as data.
export default function AccordionBouncyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Accordion
      onValueChange={outcome} // @outcome
      variant="cards"
      motion="bouncy"
      defaultValue={["calendar"]}
      className="w-full max-w-sm"
      items={[
        {
          value: "brief",
          icon: <Icon icon={FileIcon} />,
          title: "Release brief",
          content:
            "Collect launch notes, owners and risks in one handoff before the release window opens.",
        },
        {
          value: "launch",
          icon: <Icon icon={ShieldCheckIcon} />,
          title: "Launch checklist",
          content: "Verify copy, links, analytics, rollback steps and final approvals.",
        },
        {
          value: "calendar",
          icon: <Icon icon={CalendarIcon} />,
          title: "Rollout calendar",
          content: "Plan announcements, staging checks and quiet periods around one timeline.",
        },
        {
          value: "ship",
          icon: <Icon icon={PackageCheckIcon} />,
          title: "Ship build",
          content: "Track the artifact, the deploy status and the final sign-off.",
        },
      ]}
    />
  );
}
