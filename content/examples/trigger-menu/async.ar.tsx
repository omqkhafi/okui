"use client";

import { Label } from "@/components/okui/label";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuList,
  TriggerMenuStatus,
} from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const channels = ["الإعلانات", "التصميم", "مراجعات التصميم", "الهندسة", "عام", "الإطلاقات", "الدعم"];

function searchChannels(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(
      () => resolve(channels.filter((channel) => channel.includes(query))),
      700,
    );
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

// While a load runs the list is `aria-busy` and fades, and the last results stay until the next
// ones land. The status line and the empty message both know when it is loading.
export default function TriggerMenuAsyncExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-async">الرسالة</Label>
      <TriggerMenu
        triggers={[{ char: "#", type: "channel", items: searchChannels }]}
        onSelect={outcome} // @outcome
      >
        <TriggerMenuInput id="trigger-menu-async" fullWidth placeholder="اكتب # لربط قناة" />
        <TriggerMenuContent>
          <TriggerMenuStatus visible>
            {(state) =>
              state.loading ? "جارٍ تحميل القنوات…" : state.count ? `${state.count} من القنوات` : ""
            }
          </TriggerMenuStatus>
          <TriggerMenuEmpty>
            {(state) => (state.empty && !state.loading ? `لا قناة تطابق “${state.query}”` : null)}
          </TriggerMenuEmpty>
          <TriggerMenuList />
        </TriggerMenuContent>
      </TriggerMenu>
    </div>
  );
}
