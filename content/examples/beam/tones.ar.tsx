"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";

const TONES = [
  { tone: "colorful", name: "ملوّن" },
  { tone: "mono", name: "حبر" },
  { tone: "ocean", name: "محيط" },
  { tone: "sunset", name: "غروب" },
  { tone: "forest", name: "غابة" },
  { tone: "candy", name: "حلوى" },
  { tone: "ice", name: "جليد" },
  { tone: "gold", name: "ذهبي" },
  { tone: "success", name: "نجاح" },
  { tone: "warning", name: "تنبيه" },
  { tone: "destructive", name: "إتلاف" },
] as const;

// One turn in every tone. A new key plays it again.
export default function BeamTonesArExample() {
  const [round, setRound] = useState(0);

  return (
    <div className="grid w-full max-w-sm grid-cols-2 gap-2 rounded-(--ok-radius-surface-lg) bg-card p-4 text-sm shadow-md">
      {TONES.map(({ tone, name }) => (
        <div key={tone} className="relative rounded-(--ok-radius-control) bg-muted/50 px-3 py-2">
          <Beam key={round} once tone={tone} />
          {name}
        </div>
      ))}
      <Button variant="ghost" onClick={() => setRound(round + 1)}>
        أعد التشغيل
      </Button>
    </div>
  );
}
