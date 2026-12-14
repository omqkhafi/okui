import { Button } from "@/components/okui/button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";

const notes = [
  "The drawer rises from any edge, rests on snap points and follows your finger with the spring of a system sheet.",
  "Snap points take fractions of the screen, pixels, rem, percentages or the content's own size.",
  "Dragging a list scrolls it until it reaches the top, and then the same gesture moves the drawer.",
  "The handle steps through the snap points with a press, the arrow keys, Home and End.",
  "Below a snap point you choose, the page behind stays usable and undimmed.",
  "Drawers opened from inside each other stack, and the one beneath steps back.",
  "The on-screen keyboard pushes the drawer up, and the focused field scrolls into view inside it.",
  "With reduced motion, drawers fade in and out instead of sliding.",
];

// The body is the part that scrolls, between a header and a footer that stay. A drag down scrolls
// it first; once it is at the top the same gesture moves the sheet.
export default function DrawerScrollExample() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="secondary" />}>Release notes</DrawerTrigger>
      <DrawerContent initialFocus="content" className="h-[28rem]">
        <DrawerHeader>
          <DrawerTitle>Release notes</DrawerTitle>
          <DrawerDescription>Everything new in the drawer.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="flex flex-col gap-3">
          {[...notes, ...notes].map((note, index) => (
            <p key={index} className="m-0 text-sm text-muted-foreground">
              {note}
            </p>
          ))}
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Got it</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
