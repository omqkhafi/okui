// SPDX-License-Identifier: Apache-2.0

// What every scene of the home wall shares. A scene is a small piece of a product, built only from
// OKUI components, with its own words in both languages: the wall turns from one to the other.
export type SceneLang = "en" | "ar";

export type SceneProps = { lang: SceneLang };

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
