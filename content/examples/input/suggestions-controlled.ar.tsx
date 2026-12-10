"use client";

import { useState } from "react";

import { Input } from "@/components/okui/input";

const cities = [
  "الرياض",
  "جدة",
  "مكة المكرمة",
  "المدينة المنورة",
  "الدمام",
  "الخبر",
  "الطائف",
  "تبوك",
  "أبها",
  "بريدة",
];

export default function InputSuggestionsControlledExample() {
  const [city, setCity] = useState("");
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Input
        fullWidth
        aria-label="المدينة"
        placeholder="اكتب مدينة"
        suggestions={cities}
        value={city}
        onValueChange={setCity}
      />
      <p className="text-sm text-muted-foreground" dir="auto">
        {city || "—"}
      </p>
    </div>
  );
}
