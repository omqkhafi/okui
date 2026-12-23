// SPDX-License-Identifier: Apache-2.0
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { CheckIcon } from "@/lib/okui/icons/check";
import { CopyIcon } from "@/lib/okui/icons/copy";

import { Icon } from "../site-icon";

/**
 * The install command on one line, with its Copy button at the end. A command wider than the box
 * scrolls inside it, and an edge fades while there is more behind it. The box is LTR in every
 * locale, because the command is.
 */
export function HeroCommand({
  command,
  label,
  copyLabel,
  copiedLabel,
}: {
  command: string;
  label: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ over: false, start: false, end: false });
  const [copied, setCopied] = useState(false);
  // What is being installed, its address, is in full ink; the runner before it is quiet.
  const address = command.lastIndexOf(" ") + 1;

  const measure = useCallback(() => {
    const element = scroller.current;
    if (!element) return;
    const hidden = element.scrollWidth - element.clientWidth;
    const next = {
      over: hidden > 1,
      start: element.scrollLeft > 1,
      end: hidden - element.scrollLeft > 1,
    };
    setEdges((now) =>
      now.over === next.over && now.start === next.start && now.end === next.end ? now : next,
    );
  }, []);

  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const observer = new ResizeObserver(measure);
    // The box, and the text inside it, whose width changes when the font arrives.
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, [measure]);

  const copy = () => {
    void navigator.clipboard.writeText(command).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  return (
    <div className="hero-cli" dir="ltr">
      <span className="hero-cli-prompt" aria-hidden="true">
        $
      </span>
      <div
        ref={scroller}
        className="hero-cli-scroll"
        role="group"
        aria-label={label}
        // A region that scrolls must be reachable by keyboard; one that does not is no tab stop.
        tabIndex={edges.over ? 0 : undefined}
        data-fade-start={edges.start ? "" : undefined}
        data-fade-end={edges.end ? "" : undefined}
        onScroll={measure}
      >
        <code className="hero-cli-text">
          {command.slice(0, address)}
          <span className="hero-cli-address">{command.slice(address)}</span>
        </code>
      </div>
      <button type="button" className="hero-cli-copy ok-focus-ring ok-press" onClick={copy}>
        <Icon icon={copied ? CheckIcon : CopyIcon} size={14} />
        {/* Both words hold one cell, so the box does not change width when the word does. */}
        <span className="hero-cli-word">
          <span aria-hidden={copied} data-shown={copied ? undefined : ""}>
            {copyLabel}
          </span>
          <span aria-hidden={!copied} data-shown={copied ? "" : undefined}>
            {copiedLabel}
          </span>
        </span>
      </button>
    </div>
  );
}
