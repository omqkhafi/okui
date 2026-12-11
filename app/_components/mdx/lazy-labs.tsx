// SPDX-License-Identifier: Apache-2.0
"use client";

// The client components only a few pages draw: the labs, the generator, the palettes and the sound
// library. They are loaded from here, in the browser's module graph, so a page that does not draw
// one does not list its script (nor the form controls and the color code it brings): the page's
// own list is what the server graph reaches, and the server graph reaches only this file.
// They still render on the server, so a page that draws one has it in its HTML, and the browser
// loads the chunk with that page.
import dynamic from "next/dynamic";

export const ColorFormat = dynamic(() => import("./color-palettes").then((m) => m.ColorFormat));
export const ColorPalettes = dynamic(() => import("./color-palettes").then((m) => m.ColorPalettes));
export const MicroLab = dynamic(() => import("./micro-lab").then((m) => m.MicroLab));
export const MorphLab = dynamic(() => import("./morph-lab").then((m) => m.MorphLab));
export const MorphSequence = dynamic(() => import("./morph-lab").then((m) => m.MorphSequence));
export const SoundLibrary = dynamic(() => import("./sound-library").then((m) => m.SoundLibrary));
export const ThemeGenerator = dynamic(() =>
  import("./theme-generator").then((m) => m.ThemeGenerator),
);
