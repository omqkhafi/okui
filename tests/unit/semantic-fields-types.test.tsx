// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import * as React from "react";

import type { EmailInputProps } from "../../registry/okui/components/email-input";
import type { InputProps } from "../../registry/okui/components/input";
import type {
  PasswordFieldInputProps,
  PasswordFieldProps,
} from "../../registry/okui/components/password-field";
import type { SearchInputProps } from "../../registry/okui/components/search-input";
import type { TextareaProps } from "../../registry/okui/components/textarea";
import type { UrlInputProps } from "../../registry/okui/components/url-input";
import type { TriggerMenuProps } from "../../registry/okui/components/trigger-menu";

type NativeSelect = NonNullable<InputProps["onSelect"]>;
type TriggerSelect = NonNullable<TriggerMenuProps["onSelect"]>;

const nativeSelect: NativeSelect = () => {};
const triggerSelect: TriggerSelect = () => {};

const _input: InputProps = {
  onSelect: nativeSelect,
  onTriggerSelect: triggerSelect,
};
const _email: EmailInputProps = {
  onSelect: nativeSelect,
  clearable: true,
  icon: null,
  loading: false,
  suffix: "@company.sa",
  name: "email",
};
const _search: SearchInputProps = { onSelect: nativeSelect, onSearch: () => {} };
const _url: UrlInputProps = { onSelect: nativeSelect, openable: true };
const areaSelect: NonNullable<TextareaProps["onSelect"]> = () => {};
const _area: TextareaProps = { onSelect: areaSelect, onTriggerSelect: triggerSelect };
const _passwordDefault: PasswordFieldProps = {
  onSelect: nativeSelect,
  className: "password-root",
  inputClassName: "password-input",
  id: "pw",
  name: "password",
  autoComplete: "current-password",
  maxLength: 64,
  required: true,
  onChange: () => {},
  onBlur: () => {},
};
const _passwordCompound: PasswordFieldProps = {
  className: "password-root",
  children: "parts",
};
const _passwordInput: PasswordFieldInputProps = {
  onSelect: nativeSelect,
  className: "password-input",
  id: "pw",
  name: "password",
  autoComplete: "new-password",
};

void [_input, _email, _search, _url, _area, _passwordDefault, _passwordCompound, _passwordInput];

describe("semantic field types", () => {
  test("the type fixtures compile", () => {
    expect(true).toBe(true);
  });
});

// Negative cases, held by typecheck:
// @ts-expect-error trigger callback is not a native select handler
const _badSelect: InputProps = { onSelect: triggerSelect };
// @ts-expect-error a DOM event handler is not a trigger callback
const _badTrigger: InputProps = { onTriggerSelect: nativeSelect };
// @ts-expect-error removed specialized prop
const _domains: InputProps = { domains: [] };
// @ts-expect-error removed specialized prop
const _add: InputProps = { addDomains: [] };
// @ts-expect-error removed specialized prop
const _exclude: InputProps = { excludeDomains: [] };
// @ts-expect-error removed specialized prop
const _searchProp: InputProps = { onSearch: () => {} };
// @ts-expect-error removed specialized prop
const _debounce: InputProps = { debounce: 1 };
// @ts-expect-error removed specialized prop
const _protocol: InputProps = { protocol: "https" };
// @ts-expect-error removed specialized prop
const _protocols: InputProps = { protocols: ["https"] };
// @ts-expect-error removed specialized prop
const _openProtocols: InputProps = { openProtocols: ["https"] };
// @ts-expect-error removed specialized prop
const _normalize: InputProps = { normalize: true };
// @ts-expect-error removed specialized prop
const _openable: InputProps = { openable: true };
// @ts-expect-error strength is not an Input prop
const _strength: InputProps = { strength: true };
// @ts-expect-error EmailInput has no shortcut
const _emailShortcut: EmailInputProps = { shortcut: "/" };
// @ts-expect-error EmailInput has no prefix
const _emailPrefix: EmailInputProps = { prefix: "x" };
// @ts-expect-error EmailInput has no affixConflict
const _emailAffix: EmailInputProps = { affixConflict: "shift" };
// @ts-expect-error EmailInput has no type
const _emailType: EmailInputProps = { type: "email" };
// @ts-expect-error EmailInput has no onSearch
const _emailSearch: EmailInputProps = { onSearch: () => {} };
// @ts-expect-error EmailInput has no protocol
const _emailProtocol: EmailInputProps = { protocol: "https" };
// @ts-expect-error EmailInput suffix is a string
const _emailSuffix: EmailInputProps = { suffix: React.createElement("span") };
// @ts-expect-error SearchInput has no type
const _searchType: SearchInputProps = { type: "search" };
// @ts-expect-error UrlInput has no type
const _urlType: UrlInputProps = { type: "url" };
// @ts-expect-error compound PasswordField rejects inputClassName
const _pwCompoundInputClass: PasswordFieldProps = {
  className: "x",
  children: "parts",
  inputClassName: "y",
};
const _pwCompoundWrapper: PasswordFieldProps = {
  className: "x",
  children: "parts",
  // @ts-expect-error compound PasswordField rejects wrapperClassName
  wrapperClassName: "y",
};
// @ts-expect-error compound PasswordField rejects ref
const _pwCompoundRef: PasswordFieldProps = {
  className: "x",
  children: "parts",
  ref: { current: null },
};
// @ts-expect-error compound PasswordField rejects id
const _pwCompoundId: PasswordFieldProps = { className: "x", children: "parts", id: "pw" };
// @ts-expect-error compound PasswordField rejects name
const _pwCompoundName: PasswordFieldProps = { className: "x", children: "parts", name: "password" };
// @ts-expect-error compound PasswordField rejects autoComplete
const _pwCompoundAuto: PasswordFieldProps = {
  className: "x",
  children: "parts",
  autoComplete: "current-password",
};
// @ts-expect-error compound PasswordField rejects placeholder
const _pwCompoundPlaceholder: PasswordFieldProps = {
  className: "x",
  children: "parts",
  placeholder: "Password",
};
// @ts-expect-error compound PasswordField rejects maxLength
const _pwCompoundMax: PasswordFieldProps = { className: "x", children: "parts", maxLength: 64 };
// @ts-expect-error compound PasswordField rejects onChange
const _pwCompoundChange: PasswordFieldProps = {
  className: "x",
  children: "parts",
  onChange: () => {},
};
// @ts-expect-error compound PasswordField rejects onBlur
const _pwCompoundBlur: PasswordFieldProps = { className: "x", children: "parts", onBlur: () => {} };
// @ts-expect-error default PasswordField rejects wrapperClassName
const _pwDefaultWrapper: PasswordFieldProps = { wrapperClassName: "y" };
// @ts-expect-error default PasswordField rejects type
const _pwDefaultType: PasswordFieldProps = { type: "password" };
// @ts-expect-error PasswordFieldInput rejects value
const _pwInputValue: PasswordFieldInputProps = { value: "x" };
// @ts-expect-error PasswordFieldInput rejects defaultValue
const _pwInputDefault: PasswordFieldInputProps = { defaultValue: "x" };
// @ts-expect-error PasswordFieldInput rejects onValueChange
const _pwInputChange: PasswordFieldInputProps = { onValueChange: () => {} };
// @ts-expect-error PasswordFieldInput rejects disabled
const _pwInputDisabled: PasswordFieldInputProps = { disabled: true };
// @ts-expect-error PasswordFieldInput rejects readOnly
const _pwInputReadOnly: PasswordFieldInputProps = { readOnly: true };
// @ts-expect-error PasswordFieldInput rejects size
const _pwInputSize: PasswordFieldInputProps = { size: "lg" };
// @ts-expect-error PasswordFieldInput rejects variant
const _pwInputVariant: PasswordFieldInputProps = { variant: "bare" };
// @ts-expect-error PasswordFieldInput rejects focusRing
const _pwInputRing: PasswordFieldInputProps = { focusRing: true };
// @ts-expect-error PasswordFieldInput rejects focusLine
const _pwInputLine: PasswordFieldInputProps = { focusLine: true };
// @ts-expect-error PasswordFieldInput rejects fullWidth
const _pwInputFull: PasswordFieldInputProps = { fullWidth: true };
// @ts-expect-error PasswordFieldInput rejects alwaysLeft
const _pwInputLeft: PasswordFieldInputProps = { alwaysLeft: true };
void [
  _badSelect,
  _badTrigger,
  _domains,
  _add,
  _exclude,
  _searchProp,
  _debounce,
  _protocol,
  _protocols,
  _openProtocols,
  _normalize,
  _openable,
  _strength,
  _emailShortcut,
  _emailPrefix,
  _emailAffix,
  _emailType,
  _emailSearch,
  _emailProtocol,
  _emailSuffix,
  _searchType,
  _urlType,
  _pwCompoundInputClass,
  _pwCompoundWrapper,
  _pwCompoundRef,
  _pwCompoundId,
  _pwCompoundName,
  _pwCompoundAuto,
  _pwCompoundPlaceholder,
  _pwCompoundMax,
  _pwCompoundChange,
  _pwCompoundBlur,
  _pwDefaultWrapper,
  _pwDefaultType,
  _pwInputValue,
  _pwInputDefault,
  _pwInputChange,
  _pwInputDisabled,
  _pwInputReadOnly,
  _pwInputSize,
  _pwInputVariant,
  _pwInputRing,
  _pwInputLine,
  _pwInputFull,
  _pwInputLeft,
];
