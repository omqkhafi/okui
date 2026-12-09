import { UserIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";

export default function InputTextIconExample() {
  return (
    <Input icon={<Icon icon={UserIcon} />} aria-label="اسم المستخدم" placeholder="اسم المستخدم" />
  );
}
