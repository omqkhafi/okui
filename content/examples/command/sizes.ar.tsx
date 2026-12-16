"use client";

import { Command, CommandInput, CommandItem, CommandList } from "@/components/okui/command";

const sizes = [
  ["sm", "صغير"],
  ["default", "افتراضي"],
  ["lg", "كبير"],
] as const;

// الصف درجة من سلّم الصفوف: `sm` بارتفاع 28 بكسل، و`default` 32، و`lg` 36، بنصّه وأيقونته. والصندوق
// هو سطح الطبقة العلوية، تعبئة عائمة تحت ظلٍّ كبير، والبحث حقل مجرّد تحته خط فاصل.
export default function CommandSizesExample() {
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-3">
      {sizes.map(([size, label]) => (
        <Command key={size} size={size} className="[--ok-command-list-height:8rem]">
          <CommandInput aria-label={label} placeholder={label} />
          <CommandList>
            <CommandItem value="one">الأمر الأول</CommandItem>
            <CommandItem value="two">الأمر الثاني</CommandItem>
            <CommandItem value="three">الأمر الثالث</CommandItem>
          </CommandList>
        </Command>
      ))}
    </div>
  );
}
