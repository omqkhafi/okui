// SPDX-License-Identifier: Apache-2.0
import type { FieldLook } from "@/hooks/okui/use-field-look";

/**
 * The look a field takes when neither the field nor a `FieldLookProvider` above it says otherwise.
 * `shadcn init` with an OKUI preset writes this file from the preset's field variant and focus ring;
 * edit it by hand, or run init with another preset, to change it for the whole project.
 */
export const DEFAULT_LOOK: Required<FieldLook> = {
  variant: "soft",
  focusRing: false,
};
