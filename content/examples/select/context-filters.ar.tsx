"use client";

import { useState } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Input } from "@/components/okui/input";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";

const statuses = [
  { value: "todo", label: "للتنفيذ" },
  { value: "doing", label: "قيد التنفيذ" },
  { value: "done", label: "مكتملة" },
];

const teams = [
  { value: "design", label: "التصميم" },
  { value: "web", label: "الويب" },
  { value: "mobile", label: "الجوال" },
  { value: "data", label: "البيانات" },
];

const tasks = [
  { title: "إعادة تصميم صفحة تسجيل الدخول", status: "doing", team: "design" },
  { title: "إصلاح منتقي التاريخ على الشاشات الصغيرة", status: "todo", team: "web" },
  { title: "إطلاق الإشعارات الفورية", status: "doing", team: "mobile" },
  { title: "نقل التقارير إلى المستودع الجديد", status: "done", team: "data" },
  { title: "مراجعة تباين الألوان في الوضع الداكن", status: "todo", team: "design" },
  { title: "تخزين واجهة الأسعار مؤقتًا", status: "done", team: "web" },
  { title: "وضع عدم الاتصال لقائمة الطلبات", status: "todo", team: "mobile" },
];

const label = (list: { value: string; label: string }[], value: string) =>
  list.find((item) => item.value === value)?.label ?? value;

// A filter bar: a search, a single choice and a multiple choice narrow one list, with the count and
// an empty state that offers the way back.
export default function SelectContextFiltersExample() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const shown = tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!status || task.status === status) &&
      (selected.length === 0 || selected.includes(task.team)),
  );
  const filtered = query !== "" || status !== null || selected.length > 0;
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          type="search"
          aria-label="ابحث في المهام"
          placeholder="ابحث في المهام"
          value={query}
          onValueChange={setQuery}
          className="min-w-40 flex-1"
        />
        <Select
          items={statuses}
          clearable
          value={status}
          onValueChange={setStatus}
          placeholder="أي حالة"
        >
          <SelectTrigger aria-label="الحالة" className="w-36" />
          <SelectContent />
        </Select>
        <Select
          items={teams}
          multiple
          clearable
          value={selected}
          onValueChange={setSelected}
          placeholder="كل الفرق"
        >
          <SelectTrigger aria-label="الفرق" className="w-36" />
          <SelectContent />
        </Select>
      </div>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span aria-live="polite">
          {shown.length} من {tasks.length} مهام
        </span>
        {filtered ? (
          <Button
            variant="link"
            size="sm"
            onClick={() => {
              setQuery("");
              setStatus(null);
              setSelected([]);
            }}
          >
            مسح المرشحات
          </Button>
        ) : null}
      </div>
      {shown.length > 0 ? (
        <ul className="flex flex-col divide-y divide-border rounded-xl border border-border">
          {shown.map((task) => (
            <li key={task.title} className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="min-w-0 flex-1 truncate text-sm">{task.title}</span>
              <Badge variant="secondary">{label(teams, task.team)}</Badge>
              <Badge variant="secondary">{label(statuses, task.status)}</Badge>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          لا توجد مهمة تطابق هذه المرشحات.
        </p>
      )}
    </div>
  );
}
