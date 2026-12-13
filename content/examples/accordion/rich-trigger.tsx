import {
  Accordion,
  AccordionDescription,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTitle,
  AccordionTrigger,
} from "@/components/okui/accordion";
import { Icon } from "@/components/okui/icon";
import { BellIcon } from "@/lib/okui/icons/bell";
import { ShieldCheckIcon } from "@/lib/okui/icons/shield-check";
import { UserCircleIcon } from "@/lib/okui/icons/user-circle";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A trigger can carry an icon before its text, and a title with a line under it. The icon is
// decoration (aria-hidden): the title is the name. indicatorPosition moves the chevron.
export default function AccordionRichTriggerExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Accordion
      onValueChange={outcome} // @outcome
      variant="outline"
      className="w-full max-w-md"
      defaultValue={["profile"]}
    >
      <AccordionItem value="profile">
        <AccordionHeader>
          <AccordionTrigger icon={<Icon icon={UserCircleIcon} />}>
            <AccordionTitle>Profile</AccordionTitle>
            <AccordionDescription>Name, photo and bio</AccordionDescription>
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>Update how you appear to other people.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="security">
        <AccordionHeader>
          <AccordionTrigger icon={<Icon icon={ShieldCheckIcon} />}>
            <AccordionTitle>Security</AccordionTitle>
            <AccordionDescription>Password and two-factor</AccordionDescription>
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>Review the devices signed in to your account.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="alerts">
        <AccordionHeader>
          <AccordionTrigger icon={<Icon icon={BellIcon} />} indicatorPosition="start">
            <AccordionTitle>Alerts (chevron at the start)</AccordionTitle>
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>Choose what reaches you, and how often.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
