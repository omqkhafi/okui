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
    title: "صدر الإصدار 2.4",
    dateTime: "2026-11-10",
    time: "اليوم",
    description: "بحث أسرع للجميع.",
  },
  {
    icon: GitMergeIcon,
    title: "دُمج تغيير التخزين المؤقت",
    dateTime: "2026-11-09",
    time: "أمس",
    description: "دمجه علي في الفرع الرئيسي.",
  },
  {
    icon: GitPullRequestIcon,
    title: "فُتح طلب سحب",
    dateTime: "2026-11-08",
    time: "8 نوفمبر",
    description: "تخزين نتائج البحث مؤقتًا.",
  },
  {
    icon: UserAddIcon,
    title: "انضم خالد",
    dateTime: "2026-11-06",
    time: "6 نوفمبر",
    description: "أهلًا بك في الفريق.",
  },
];

// Anything inside a marker replaces its dot: an icon is sized by the marker, and takes its color.
// The marker is hidden from a screen reader, so the icon needs no name.
export default function TimelineIconsExample() {
  return (
    <Timeline size="lg" aria-label="النشاط" className="w-full max-w-md">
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
