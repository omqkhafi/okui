import { TimeInput } from "@/components/okui/date-input";

export default function InputTimeLimitsExample() {
  return <TimeInput aria-label="Opening hours" min="09:00" max="17:30" defaultValue="18:15" />;
}
