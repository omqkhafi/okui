// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Avatar } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import {
  EmptyState,
  EmptyStateAction,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/okui/empty-state";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { Segmented } from "@/components/okui/segmented";
import { Textarea } from "@/components/okui/textarea";
import { Toaster, useToaster } from "@/components/okui/toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { ArchiveIcon } from "@/lib/okui/icons/archive";
import { AttachmentIcon } from "@/lib/okui/icons/attachment";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { FileIcon } from "@/lib/okui/icons/file";
import { InboxIcon } from "@/lib/okui/icons/inbox";
import { MoreHorizontalIcon } from "@/lib/okui/icons/more-horizontal";
import { SendIcon } from "@/lib/okui/icons/send";

import type { Content } from "../../../_lib/create-content";
import { fillText } from "../../../_lib/create-content";

type C = Content["inbox"];

/** A mail client: a list that can be searched and filtered, and the conversation open beside it, or over it on a narrow screen. */
export default function InboxScene({ c }: { c: C }) {
  const toast = useToaster();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [read, setRead] = useState<string[]>([]);
  const [archived, setArchived] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(c.messages[0]?.id ?? null);
  // On a narrow screen the list and the conversation take turns.
  const [showList, setShowList] = useState(true);
  const [draft, setDraft] = useState("");

  const isUnread = (id: string, unread: boolean) => unread && !read.includes(id);
  const list = c.messages.filter(
    (message) =>
      !archived.includes(message.id) &&
      (filter === "all" || isUnread(message.id, message.unread)) &&
      `${message.from} ${message.subject} ${message.preview}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const open = c.messages.find(
    (message) => message.id === openId && !archived.includes(message.id),
  );

  function choose(id: string) {
    setOpenId(id);
    setRead((before) => [...before, id]);
    setShowList(false);
    setDraft("");
  }

  return (
    <div className="grid min-h-[46rem] bg-background text-foreground @3xl:grid-cols-[22rem_minmax(0,1fr)]">
      <section
        aria-label={c.title}
        className={`flex min-w-0 flex-col border-border @3xl:flex @3xl:border-e ${showList ? "flex" : "hidden"}`}
      >
        <div className="flex flex-col gap-3 border-b border-border p-4">
          <h2 className="text-base font-semibold">{c.title}</h2>
          <Input
            type="search"
            aria-label={c.search}
            placeholder={c.search}
            value={query}
            onValueChange={setQuery}
            fullWidth
          />
          <Segmented
            size="sm"
            aria-label={c.title}
            value={filter}
            onValueChange={(next) => next && setFilter(next)}
            options={[
              { value: "all", label: c.filters.all },
              { value: "unread", label: c.filters.unread },
            ]}
          />
        </div>
        {list.length === 0 ? (
          <div className="p-4">
            <EmptyState variant="outline">
              <EmptyStateMedia />
              <EmptyStateTitle>{c.empty.title}</EmptyStateTitle>
              <EmptyStateDescription>{c.empty.text}</EmptyStateDescription>
              <EmptyStateActions>
                <EmptyStateAction variant="secondary" onClick={() => setFilter("all")}>
                  {c.empty.action}
                </EmptyStateAction>
              </EmptyStateActions>
            </EmptyState>
          </div>
        ) : (
          <ul className="flex flex-col">
            {list.map((message) => {
              const unread = isUnread(message.id, message.unread);
              return (
                <li key={message.id} className="border-b border-border last:border-b-0">
                  <button
                    type="button"
                    aria-current={message.id === open?.id ? "true" : undefined}
                    onClick={() => choose(message.id)}
                    className="ok-focus-ring flex w-full gap-3 p-4 text-start hover:bg-muted/50 aria-[current=true]:bg-muted"
                  >
                    <Avatar name={message.from} />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex items-center gap-2">
                        <span
                          className={`truncate text-sm ${unread ? "font-semibold" : "font-medium"}`}
                        >
                          {message.from}
                        </span>
                        {unread ? (
                          <span
                            className="size-2 shrink-0 rounded-full bg-primary"
                            aria-label="•"
                          />
                        ) : null}
                        <span className="ms-auto shrink-0 text-xs text-muted-foreground">
                          {message.time}
                        </span>
                      </span>
                      <span className="truncate text-sm">{message.subject}</span>
                      <span className="line-clamp-2 text-xs text-muted-foreground">
                        {message.preview}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section
        aria-label={open?.subject ?? c.title}
        className={`min-w-0 flex-col @3xl:flex ${showList ? "hidden" : "flex"}`}
      >
        {open ? (
          <>
            <header className="flex items-center gap-2 border-b border-border p-3 @2xl:px-6">
              <Button
                variant="ghost"
                size="icon"
                aria-label={c.back}
                className="@3xl:hidden"
                onClick={() => setShowList(true)}
              >
                <Icon icon={ChevronLeftIcon} />
              </Button>
              <Avatar name={open.from} />
              <div className="flex min-w-0 flex-1 flex-col text-sm leading-tight">
                <span className="truncate font-medium">{open.from}</span>
                <span className="truncate text-xs text-muted-foreground" dir="ltr">
                  {open.email}
                </span>
              </div>
              <Tooltip>
                <TooltipTrigger
                  render={<Button variant="ghost" size="icon" aria-label={c.archive} />}
                  onClick={() => {
                    setArchived((before) => [...before, open.id]);
                    setShowList(true);
                    toast(c.archived);
                  }}
                >
                  <Icon icon={ArchiveIcon} />
                </TooltipTrigger>
                <TooltipContent>{c.archive}</TooltipContent>
              </Tooltip>
              <Menu>
                <MenuTrigger render={<Button variant="ghost" size="icon" aria-label={c.more} />}>
                  <Icon icon={MoreHorizontalIcon} />
                </MenuTrigger>
                <MenuContent>
                  <MenuItem value="unread">{c.menu.markUnread}</MenuItem>
                  <MenuItem value="mute">{c.menu.mute}</MenuItem>
                  <MenuItem value="delete">{c.menu.delete}</MenuItem>
                </MenuContent>
              </Menu>
            </header>
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 @2xl:p-6">
              <h3 className="text-lg font-semibold">{open.subject}</h3>
              <div className="flex max-w-2xl flex-col gap-3 text-sm leading-relaxed">
                {open.body.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              {open.attachment ? (
                <div className="flex w-fit items-center gap-2 rounded-(--ok-radius-control) border border-border px-3 py-2 text-sm">
                  <Icon icon={FileIcon} />
                  <span dir="ltr">{open.attachment}</span>
                </div>
              ) : null}
            </div>
            <form
              className="flex flex-col gap-3 border-t border-border p-4 @2xl:px-6"
              onSubmit={(event) => {
                event.preventDefault();
                if (!draft.trim()) return;
                toast(c.sent, { description: fillText(c.sentText, { name: open.from }) });
                setDraft("");
              }}
            >
              <Textarea
                fullWidth
                rows={3}
                aria-label={c.reply}
                placeholder={fillText(c.replyPlaceholder, { name: open.from })}
                value={draft}
                onValueChange={setDraft}
              />
              <div className="flex items-center justify-between gap-2">
                <Button type="button" variant="ghost" size="icon" aria-label={c.attach}>
                  <Icon icon={AttachmentIcon} />
                </Button>
                <Button type="submit" disabled={!draft.trim()}>
                  <Icon icon={SendIcon} />
                  {c.send}
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-6">
            <EmptyState>
              <EmptyStateMedia>
                <Icon icon={InboxIcon} />
              </EmptyStateMedia>
              <EmptyStateTitle>{c.none.title}</EmptyStateTitle>
              <EmptyStateDescription>{c.none.text}</EmptyStateDescription>
            </EmptyState>
          </div>
        )}
      </section>
      <Toaster toaster={toast} />
    </div>
  );
}
