"use client";

import { useAsyncOptions } from "@ui-sdk/react/async-options";

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandStatus,
} from "@/components/okui/command";
import { useOutcome } from "@/docs/outcome"; // @outcome

const issues = [
  "إصلاح إعادة التوجيه عند الدخول",
  "وميض الوضع الداكن",
  "إضافة صفحة الفوترة",
  "البحث بطيء",
  "تحديث الاعتماديات",
  "تعطل عند الرفع",
  "التصدير إلى CSV",
  "مساعدة اختصارات لوحة المفاتيح",
];

// A stand-in for a server: it answers after 400 ms, and gives up when the request is aborted.
function searchIssues(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<{ value: string; label: string }[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      const needle = query.trim().toLowerCase();
      resolve(
        issues
          .filter((issue) => issue.toLowerCase().includes(needle))
          .map((issue) => ({ value: issue, label: issue })),
      );
    }, 400);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

// Results that come from a server are already filtered, so `filter={false}` keeps their order.
// `useAsyncOptions` waits for typing to pause and drops stale answers; `status` makes the list busy,
// puts a spinner in the field and gives the empty and status parts their `loading`. `onLoadMore`
// asks for the next page when the highlight reaches the last command.
export default function CommandAsyncExample() {
  const outcome = useOutcome(); // @outcome
  const results = useAsyncOptions(searchIssues, { debounce: 250, immediate: true });
  return (
    <Command
      className="max-w-md"
      filter={false}
      status={results.status}
      onQueryChange={(query) => results.setQuery(query)}
      onLoadMore={results.loadMore}
      onAction={outcome} // @outcome
    >
      <CommandInput placeholder="ابحث في المشكلات…" />
      <CommandStatus>
        {(state) =>
          state.loading ? "جارٍ البحث…" : `${state.count} ${state.count === 1 ? "مشكلة" : "مشكلات"}`
        }
      </CommandStatus>
      <CommandEmpty>
        {(state) => (state.empty && !state.loading ? `لا مشكلات تطابق “${state.query}”` : null)}
      </CommandEmpty>
      <CommandList>
        {results.items.map((issue) => (
          <CommandItem key={issue.value} value={issue.value} label={issue.label}>
            {issue.label}
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  );
}
