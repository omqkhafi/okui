"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { EmptyState, type EmptyStatePreset } from "@/components/okui/empty-state";

const STATES = [
  { preset: "first-use", label: "أول زيارة" },
  { preset: "no-data", label: "لا بيانات" },
  { preset: "no-results", label: "لا نتائج" },
  { preset: "error", label: "فشل" },
  { preset: "offline", label: "غير متصل" },
  { preset: "no-access", label: "لا صلاحية" },
] as const satisfies readonly { preset: EmptyStatePreset; label: string }[];

// حالة واحدة تبقى مركّبة ويتغير إعدادها المسبق. الجزء الذي تغيّر يعيد حركة دخوله، ولأنها منطقة
// حية يقول قارئ الشاشة النص الجديد مرة واحدة.
export default function EmptyStateMorphExample() {
  const [preset, setPreset] = useState<EmptyStatePreset>("first-use");

  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {STATES.map((state) => (
          <Button
            key={state.preset}
            size="sm"
            variant={preset === state.preset ? "default" : "secondary"}
            aria-pressed={preset === state.preset}
            onClick={() => setPreset(state.preset)}
          >
            {state.label}
          </Button>
        ))}
      </div>
      <EmptyState preset={preset} variant="outline" live="polite" className="min-h-72" fill />
    </div>
  );
}
