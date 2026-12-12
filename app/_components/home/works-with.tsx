// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";

// Simplified marks drawn for this page that stand for the named projects; none is a copy of
// anyone's artwork files.
const MARKS: [name: string, mark: ReactNode][] = [
  [
    "shadcn CLI",
    <>
      <path d="M19 12 12 19" />
      <path d="M17 4 4 17" />
    </>,
  ],
  [
    "UI SDK",
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <rect x="8.5" y="8.5" width="7" height="7" rx="2" />
    </>,
  ],
  [
    "Tailwind CSS v4",
    <>
      <path d="M3 9.5c1.5-3.5 4-4.5 6.5-3.2s4.5 2.2 7 .2c1-.8 2-1.6 4.5-1.8" />
      <path d="M3 17.5c1.5-3.5 4-4.5 6.5-3.2s4.5 2.2 7 .2c1-.8 2-1.6 4.5-1.8" />
    </>,
  ],
  [
    "Hugeicons",
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <path d="M9 8v8M15 8v8M9 12h6" />
    </>,
  ],
];

export function WorksWith({ label }: { label: string }) {
  return (
    <p className="hero-works">
      <span>{label}</span>
      <span dir="ltr" className="hero-works-list">
        {MARKS.map(([name, mark]) => (
          <span key={name} className="hero-works-item">
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              {mark}
            </svg>
            {name}
          </span>
        ))}
      </span>
    </p>
  );
}
