"use client";

import * as React from "react";

import { Avatar } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import { Separator } from "@/components/okui/separator";
import { SkeletonRegion } from "@/components/okui/skeleton-region";

const people = [
  { name: "عمر الخالدي", note: "اعتمد ملاحظات الإصدار." },
  { name: "نورة الصالح", note: "طلبت أسماء الخطوات على شريط التقدم." },
  { name: "يوسف الحداد", note: "دمج تغييرات الانضمام." },
];

// يكرر `count` الهيكل لقائمة. لكل صف صورة وسطران كما في الصفوف الحقيقية، فلا يبقى من تدرج
// الارتفاع في النهاية إلا فرق النص.
export default function SkeletonListExample() {
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Button
        size="sm"
        variant="secondary"
        className="self-start"
        disabled={loading}
        onClick={() => setLoading(true)}
      >
        إعادة التحميل
      </Button>
      <SkeletonRegion avatar lines={2} count={3} loading={loading} label="جارٍ تحميل النشاط">
        <ul className="flex flex-col gap-4">
          {people.map((person, index) => (
            <React.Fragment key={person.name}>
              {index > 0 ? <Separator /> : null}
              <li className="flex items-start gap-3">
                <Avatar name={person.name} size="lg" />
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{person.name}</span>
                  <span className="text-sm text-muted-foreground">{person.note}</span>
                </div>
              </li>
            </React.Fragment>
          ))}
        </ul>
      </SkeletonRegion>
    </div>
  );
}
