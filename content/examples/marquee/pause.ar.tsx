import { Button } from "@/components/okui/button";
import { Marquee } from "@/components/okui/marquee";

const links = ["الأسعار", "سجل التغييرات", "الحالة", "الوثائق", "المجتمع", "الوظائف", "الصحافة"];

// It stops under the mouse and while focus is inside. Tab into it and the focused link scrolls into view.
export default function MarqueePauseExample() {
  return (
    <Marquee label="روابط" pauseOnHover pauseOnFocus>
      {links.map((name) => (
        <Button key={name} variant="secondary" render={<a href="#" />}>
          {name}
        </Button>
      ))}
    </Marquee>
  );
}
