"use client";

import { useState } from "react";

import { Input } from "@/components/okui/input";

const cities = [
  "Riyadh",
  "Jeddah",
  "Mecca",
  "Medina",
  "Dammam",
  "Khobar",
  "Taif",
  "Tabuk",
  "Abha",
  "Buraidah",
];

export default function InputSuggestionsControlledExample() {
  const [city, setCity] = useState("");
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Input
        fullWidth
        aria-label="City"
        placeholder="Type a city"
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
