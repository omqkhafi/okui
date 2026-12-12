import { Notification01Icon, SecurityCheckIcon, UserCircleIcon } from "@hugeicons/core-free-icons";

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
            <AccordionTitle>الملف الشخصي</AccordionTitle>
            <AccordionDescription>الاسم والصورة والنبذة</AccordionDescription>
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>حدّث كيف تظهر للآخرين.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="security">
        <AccordionHeader>
          <AccordionTrigger icon={<Icon icon={SecurityCheckIcon} />}>
            <AccordionTitle>الأمان</AccordionTitle>
            <AccordionDescription>كلمة المرور والتحقق بخطوتين</AccordionDescription>
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>راجع الأجهزة المسجلة في حسابك.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="alerts">
        <AccordionHeader>
          <AccordionTrigger icon={<Icon icon={Notification01Icon} />} indicatorPosition="start">
            <AccordionTitle>التنبيهات (السهم في البداية)</AccordionTitle>
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>اختر ما يصل إليك وكم مرة.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
