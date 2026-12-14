import type { CSSProperties } from "react";

import { Avatar } from "@/components/okui/avatar";
import { Card, CardContent } from "@/components/okui/card";

// At the `max` radius a small thing is fully round, and a card stops short of it.
export default function AvatarPresetMaxExample() {
  return (
    <div
      data-ok-shape="rounded"
      style={{ "--ok-radius": "1.5rem" } as CSSProperties}
      className="flex items-center gap-4"
    >
      <Avatar size="lg" name="نورة العتيبي" />
      <Card size="sm" className="w-40">
        <CardContent>بطاقة</CardContent>
      </Card>
    </div>
  );
}
