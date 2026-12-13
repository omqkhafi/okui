import { Icon } from "@/components/okui/icon";
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/components/okui/timeline";
import { GitMergeIcon } from "@/lib/okui/icons/git-merge";
import { GitPullRequestIcon } from "@/lib/okui/icons/git-pull-request";
import { RocketIcon } from "@/lib/okui/icons/rocket";
import { UserAddIcon } from "@/lib/okui/icons/user-add";

const events = [
  {
    icon: RocketIcon,
    title: "Released 2.4",
    dateTime: "2026-11-10",
    time: "Today",
    description: "Faster search for everyone.",
  },
  {
    icon: GitMergeIcon,
    title: "Merged the cache change",
    dateTime: "2026-11-09",
    time: "Yesterday",
    description: "Ada merged it into main.",
  },
  {
    icon: GitPullRequestIcon,
    title: "Opened a pull request",
    dateTime: "2026-11-08",
    time: "Nov 8",
    description: "Cache search results.",
  },
  {
    icon: UserAddIcon,
    title: "Linus joined",
    dateTime: "2026-11-06",
    time: "Nov 6",
    description: "Welcome to the team.",
  },
];

// Anything inside a marker replaces its dot: an icon is sized by the marker, and takes its color.
// The marker is hidden from a screen reader, so the icon needs no name.
export default function TimelineIconsExample() {
  return (
    <Timeline size="lg" aria-label="Activity" className="w-full max-w-md">
      {events.map((event) => (
        <TimelineItem key={event.title}>
          <TimelineMarker>
            <Icon icon={event.icon} />
          </TimelineMarker>
          <TimelineConnector />
          <TimelineTitle>{event.title}</TimelineTitle>
          <TimelineTime dateTime={event.dateTime}>{event.time}</TimelineTime>
          <TimelineDescription>{event.description}</TimelineDescription>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
