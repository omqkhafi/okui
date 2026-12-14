// SPDX-License-Identifier: Apache-2.0
// Two drawings of parts, as `link` and `ai-search` were before their redraw: the tests of that kind of
// drawing keep them, so a later batch of sketches does not take their subject away.
import type { IconData } from "@/lib/okui/icon-render";

export const PartsLinkIcon: IconData = {
  name: "link",
  families: {
    rounded: [
      {
        layers: [
          {
            d: "M10 7.25L6.62 7.25A3.37 3.37 0 0 0 3.25 10.62L3.25 13.38A3.37 3.37 0 0 0 6.62 16.75L10 16.75",
            role: "out",
          },
          {
            d: "M14 7.25L17.38 7.25A3.37 3.37 0 0 1 20.75 10.62L20.75 13.38A3.37 3.37 0 0 1 17.38 16.75L14 16.75",
            role: "out",
            sec: true,
          },
          { d: "M8.25 12h7.5", role: "out" },
        ],
        lineOnly: true,
      },
    ],
    sharp: [
      {
        layers: [
          { d: "M10 7.25L3.25 7.25L3.25 16.75L10 16.75", role: "out" },
          { d: "M14 7.25L20.75 7.25L20.75 16.75L14 16.75", role: "out", sec: true },
          { d: "M8.25 12h7.5", role: "out" },
        ],
        lineOnly: true,
      },
    ],
  },
};

export const PartsAiSearchIcon: IconData = {
  name: "ai-search",
  families: {
    rounded: [
      {
        layers: [
          {
            d: "M3.505 12.54a6.235 6.235 0 1 0 12.47 0a6.235 6.235 0 1 0 -12.47 0Z",
            role: "shape",
            line: "M12.017 6.736A6.235 6.235 0 0 0 3.505 12.54A6.235 6.235 0 0 0 15.975 12.54A6.235 6.235 0 0 0 15.898 11.566",
          },
          { d: "M14.298 17.098L18.34 21.14", role: "out", sec: true },
          {
            d: "M5.655 12.54a4.085 4.085 0 1 0 8.17 0a4.085 4.085 0 1 0 -8.17 0Z",
            role: "hole",
            sec: true,
            only: "solid",
          },
        ],
        cut: [18.5, 5.5, 5.85],
      },
      {
        layers: [
          {
            d: "M18.5 1.75Q19.1 4.9 22.25 5.5Q19.1 6.1 18.5 9.25Q17.9 6.1 14.75 5.5Q17.9 4.9 18.5 1.75Z",
            role: "shape",
            sec: true,
            b1: true,
          },
        ],
      },
    ],
    sharp: [
      {
        layers: [
          {
            d: "M3.505 12.54a6.235 6.235 0 1 0 12.47 0a6.235 6.235 0 1 0 -12.47 0Z",
            role: "shape",
            line: "M12.414 6.907A6.235 6.235 0 0 0 3.505 12.54A6.235 6.235 0 0 0 15.975 12.54A6.235 6.235 0 0 0 15.826 11.184",
          },
          { d: "M14.298 17.098L18.125 20.925", role: "out", sec: true },
          {
            d: "M5.655 12.54a4.085 4.085 0 1 0 8.17 0a4.085 4.085 0 1 0 -8.17 0Z",
            role: "hole",
            sec: true,
            only: "solid",
          },
        ],
        cut: [18.25, 5.75, 5.2],
      },
      {
        layers: [
          {
            d: "M18.25 2.65L19.4 4.6L21.35 5.75L19.4 6.9L18.25 8.85L17.1 6.9L15.15 5.75L17.1 4.6Z",
            role: "shape",
            sec: true,
            b1: true,
          },
        ],
      },
    ],
  },
};
