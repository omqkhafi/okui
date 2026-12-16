"use client";

import { useState } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Input } from "@/components/okui/input";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";

const statuses = [
  { value: "todo", label: "To do" },
  { value: "doing", label: "In progress" },
  { value: "done", label: "Done" },
];

const teams = [
  { value: "design", label: "Design" },
  { value: "web", label: "Web" },
  { value: "mobile", label: "Mobile" },
  { value: "data", label: "Data" },
];

const tasks = [
  { title: "Redesign the sign-in page", status: "doing", team: "design" },
  { title: "Fix the date picker on small screens", status: "todo", team: "web" },
  { title: "Ship push notifications", status: "doing", team: "mobile" },
  { title: "Move reports to the new warehouse", status: "done", team: "data" },
  { title: "Audit color contrast in dark mode", status: "todo", team: "design" },
  { title: "Cache the pricing API", status: "done", team: "web" },
  { title: "Offline mode for the order list", status: "todo", team: "mobile" },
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
          aria-label="Search tasks"
          placeholder="Search tasks"
          value={query}
          onValueChange={setQuery}
          className="min-w-40 flex-1"
        />
        <Select
          items={statuses}
          clearable
          value={status}
          onValueChange={setStatus}
          placeholder="Any status"
        >
          <SelectTrigger aria-label="Status" className="w-36" />
          <SelectContent />
        </Select>
        <Select
          items={teams}
          multiple
          clearable
          value={selected}
          onValueChange={setSelected}
          placeholder="All teams"
        >
          <SelectTrigger aria-label="Teams" className="w-36" />
          <SelectContent />
        </Select>
      </div>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span aria-live="polite">
          {shown.length} of {tasks.length} tasks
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
            Clear filters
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
          No task matches these filters.
        </p>
      )}
    </div>
  );
}
