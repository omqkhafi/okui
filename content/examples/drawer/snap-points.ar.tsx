import { Button } from "@/components/okui/button";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";

const places = [
  { name: "قهوة الواحة", detail: "قهوة · ٠٫٣ كم" },
  { name: "مخبز الفرن الذهبي", detail: "مخبز · ٠٫٦ كم" },
  { name: "حديقة النخيل", detail: "حديقة · ٠٫٨ كم" },
  { name: "قلعة الحصن", detail: "معلم · ١ كم" },
  { name: "محمصة البن", detail: "قهوة · ١٫١ كم" },
  { name: "آيس كريم الدانة", detail: "حلويات · ١٫١ كم" },
  { name: "ساحة الشراع", detail: "حديقة · ١٫٨ كم" },
  { name: "سينما المدينة", detail: "سينما · ٢ كم" },
  { name: "سوق الميناء", detail: "سوق · ٣٫٧ كم" },
  { name: "برج الساعة", detail: "معلم · ٤٫٧ كم" },
];

// `snapPoints` are where the sheet can rest: a fraction of the screen, pixels, rem, a percentage or
// "content". It opens at the first, or at `defaultSnapPoint`, and the handle steps through them.
// The sheet's own height is the limit, so it is as tall as the largest point needs.
export default function DrawerSnapPointsExample() {
  return (
    <Drawer snapPoints={[0.25, 0.5, 1]} defaultSnapPoint={0.5} expandOnScroll>
      <DrawerTrigger render={<Button variant="secondary" />}>البحث عن مكان</DrawerTrigger>
      <DrawerContent handle="button" className="h-[calc(100dvh-3rem)]">
        <DrawerHeader>
          <DrawerTitle>أماكن قريبة</DrawerTitle>
          <DrawerDescription>اسحب الدرج أو اضغط المقبض لترى المزيد.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
            {places.map((place) => (
              <li key={place.name} className="flex flex-col gap-0.5 py-2.5 text-sm">
                <span className="font-medium">{place.name}</span>
                <span className="text-muted-foreground">{place.detail}</span>
              </li>
            ))}
          </ul>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
