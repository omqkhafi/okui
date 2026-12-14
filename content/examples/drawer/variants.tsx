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
  type DrawerVariant,
} from "@/components/okui/drawer";

const variants: DrawerVariant[] = ["outline", "soft", "bare"];

// `outline` has the edge of a card, `soft` a filled surface with no edge, and `bare` neither the
// edge nor the shadow, for a sheet that sits on a page of its own color.
export default function DrawerVariantsExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {variants.map((variant) => (
        <Drawer key={variant}>
          <DrawerTrigger render={<Button variant="secondary" />}>{variant}</DrawerTrigger>
          <DrawerContent variant={variant}>
            <DrawerHeader>
              <DrawerTitle>Variant: {variant}</DrawerTitle>
              <DrawerDescription>The look of the surface.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <p className="m-0 text-sm text-muted-foreground">
                The surface takes its colors, edge and corners from the theme.
              </p>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button />}>Done</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}
