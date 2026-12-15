"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Plan, type PlanStatus, type PlanStep } from "@/components/okui/plan";

const TITLES = [
  "قراءة اختبارات تسجيل الدخول",
  "معرفة سبب رفض الرمز",
  "تعديل فحص انتهاء الصلاحية",
  "تشغيل مجموعة الاختبارات",
  "فتح طلب دمج",
];

const stepsAt = (position: number): PlanStep[] =>
  TITLES.map((title, index) => ({
    id: `step-${index}`,
    title,
    status: (index < position ? "done" : index === position ? "running" : "pending") as PlanStatus,
  }));

// أرسل القائمة كلها من جديد، بالمعرّفات نفسها، وهي تتغير حالاتها. تبقى الخطة مفتوحة ما دام عمل باقيًا وتُطوى حين تنتهي كل الخطوات.
export default function PlanOverviewExample() {
  // -1: not started, so every step waits. TITLES.length: all done.
  const [position, setPosition] = useState(-1);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  function start() {
    clearInterval(timer.current);
    setPosition(0);
    let at = 0;
    timer.current = setInterval(() => {
      at += 1;
      setPosition(at);
      if (at >= TITLES.length) clearInterval(timer.current);
    }, 1100);
  }

  const busy = position >= 0 && position < TITLES.length;
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>خطة تعمل</CardTitle>
        <CardDescription>
          ابدأها: تظهر الخطة وكل خطوة منتظرة، ثم تأخذ كل واحدة دورها، وتُطوى حين تنتهي كلها.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Plan
          description="إصلاح اختبار تسجيل الدخول الفاشل وفتح طلب دمج."
          steps={stepsAt(position)}
        />
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm" onClick={start} disabled={busy}>
          {busy ? "يعمل…" : position < 0 ? "ابدأ" : "ابدأ من جديد"}
        </Button>
      </CardFooter>
    </Card>
  );
}
