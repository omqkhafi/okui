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
    "React",
    <>
      <ellipse cx="12" cy="12" rx="10" ry="4" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
      <circle cx="12" cy="12" r="0.75" />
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
    "TypeScript",
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="M7.5 11.5h5M10 11.5V17" />
      <path d="M17.5 12c-.5-.6-2.8-1-3.1.5s3 1.5 2.9 3.1-2.6 1.6-3.3.6" />
    </>,
  ],
];

export function WorksWith({ label }: { label: string }) {
  return (
    <p className="hero-works">
      <span>{label}</span>
      {/* Names of projects, in Latin letters: they read left to right on every page. */}
      <span dir="ltr" className="hero-works-list">
        {MARKS.map(([name, mark]) => (
          <span key={name} className="hero-works-item">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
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
