import { Button } from "@/components/okui/button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";

const sections = ["Overview", "Components", "Themes", "Foundation", "Corrections"];

// A navigation menu that opens from the start edge, where the reading starts: the left in English
// and the right in Arabic. Each link closes it, so the page behind is what the person sees next.
export default function DrawerContextMenuExample() {
  return (
    <Drawer side="start">
      <DrawerTrigger render={<Button variant="secondary" />}>Menu</DrawerTrigger>
      <DrawerContent size="sm">
        <DrawerHeader>
          <DrawerTitle>Documentation</DrawerTitle>
          <DrawerDescription>Jump to a section.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <nav aria-label="Sections">
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {sections.map((section) => (
                <li key={section}>
                  <DrawerClose render={<Button variant="ghost" className="w-full justify-start" />}>
                    {section}
                  </DrawerClose>
                </li>
              ))}
            </ul>
          </nav>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
