import { ScrollArea } from "@/components/okui/scroll-area";

const messages = [
  { from: "Hollis Grant", subject: "Launch checklist for Thursday" },
  { from: "Inès Moreau", subject: "Updated pricing page copy" },
  { from: "Kofi Mensah", subject: "Design review notes" },
  { from: "Wren Takahashi", subject: "Q4 roadmap draft" },
  { from: "Tomasz Wójcik", subject: "Re: Staging deploy failed" },
  { from: "Hollis Grant", subject: "Invoices for October" },
  { from: "Inès Moreau", subject: "Customer interview recordings" },
  { from: "Kofi Mensah", subject: "New icons for the dashboard" },
  { from: "Wren Takahashi", subject: "Offsite agenda" },
  { from: "Tomasz Wójcik", subject: "Database migration plan" },
];

// `native` keeps the browser's own scrollbars. Everything else still works: the state, the edge
// indicators, sticking to the end and the controller.
export default function ScrollAreaNativeExample() {
  return (
    <ScrollArea native edges="shadow" label="Inbox" bordered className="h-64 w-80 max-w-full">
      <ul>
        {messages.map((message) => (
          <li
            key={message.subject}
            className="flex flex-col border-b border-border px-4 py-2.5 last:border-b-0"
          >
            <span className="text-sm font-medium">{message.from}</span>
            <span className="text-sm text-muted-foreground">{message.subject}</span>
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
