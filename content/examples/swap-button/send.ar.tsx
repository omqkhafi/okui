"use client";

import { SwapButton } from "@/components/okui/swap-button";
import { SendIcon } from "@/lib/okui/icons/send";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Sent stays for two seconds, and the button is ready to send again.
export default function SwapButtonSendExample() {
  return (
    <SwapButton
      states={[
        { value: "send", label: "إرسال دعوة", icon: SendIcon },
        {
          value: "sent",
          label: "أُرسلت",
          tone: "success",
          loadingText: "جارٍ الإرسال",
          holdFor: 2000,
        },
      ]}
      onAction={(next) => (next.value === "sent" ? wait(1200) : undefined)}
    />
  );
}
