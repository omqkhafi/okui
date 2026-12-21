"use client";

import { useState } from "react";

import { EmailInput } from "@/components/okui/email-input";
import { ExpandingInput, Input, type ExpandFrom } from "@/components/okui/input";
import { PasswordField } from "@/components/okui/password-field";
import { SearchInput } from "@/components/okui/search-input";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import { Textarea } from "@/components/okui/textarea";
import { UrlInput } from "@/components/okui/url-input";

const FROM: { value: ExpandFrom; label: string }[] = [
  { value: "auto", label: "تلقائي" },
  { value: "start", label: "البداية" },
  { value: "center", label: "الوسط" },
  { value: "end", label: "النهاية" },
];

// الغلاف نفسه يطوي كل حقل. وخياراته على ExpandingInput: `expandFrom` مكان الزر المطوي، و`auto`
// (الافتراضي) يتمدد نحو الجهة التي فيها متسع. و`overlay` هل يتمدد الحقل المفتوح فوق جيرانه.
// ولكل حقل صفّه، فلا يغطي الحقل المفتوح غيره.
export default function ExpandingFieldsExample() {
  const [expandFrom, setExpandFrom] = useState<ExpandFrom>("auto");
  const [overlay, setOverlay] = useState(true);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Segmented
          aria-label="اتجاه التمدد"
          size="sm"
          value={expandFrom}
          onValueChange={(value) => value && setExpandFrom(value as ExpandFrom)}
        >
          {FROM.map((item) => (
            <SegmentedItem key={item.value} value={item.value}>
              {item.label}
            </SegmentedItem>
          ))}
        </Segmented>
        <Segmented
          aria-label="التراكب"
          size="sm"
          value={overlay ? "overlay" : "flow"}
          onValueChange={(value) => value && setOverlay(value === "overlay")}
        >
          <SegmentedItem value="overlay">فوق الجيران</SegmentedItem>
          <SegmentedItem value="flow">في التدفق</SegmentedItem>
        </Segmented>
      </div>
      <div className="flex w-full flex-col items-center gap-3">
        <ExpandingInput expandFrom={expandFrom} overlay={overlay}>
          <Input aria-label="الاسم" placeholder="الاسم" />
        </ExpandingInput>
        <ExpandingInput expandFrom={expandFrom} overlay={overlay}>
          <EmailInput aria-label="البريد" />
        </ExpandingInput>
        <ExpandingInput expandFrom={expandFrom} overlay={overlay}>
          <SearchInput aria-label="بحث" />
        </ExpandingInput>
        <ExpandingInput expandFrom={expandFrom} overlay={overlay}>
          <UrlInput aria-label="الموقع" />
        </ExpandingInput>
        <ExpandingInput expandFrom={expandFrom} overlay={overlay}>
          <PasswordField aria-label="كلمة المرور" />
        </ExpandingInput>
        <ExpandingInput expandFrom={expandFrom} overlay={overlay}>
          <Textarea aria-label="ملاحظة" placeholder="ملاحظة" />
        </ExpandingInput>
      </div>
      <code dir="ltr" className="text-xs text-muted-foreground">
        {`expandFrom="${expandFrom}" overlay={${overlay}}`}
      </code>
    </div>
  );
}
