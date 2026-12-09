"use client";

import { useEffect, useRef, useState } from "react";

import { Input } from "@/components/okui/input";

export default function InputTextLoadingExample() {
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <Input
      loading={loading}
      aria-label="اسم المستخدم"
      placeholder="اكتب للتحقق منه"
      onValueChange={() => {
        // Stands in for a request: the spinner shows while it runs.
        setLoading(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setLoading(false), 900);
      }}
    />
  );
}
