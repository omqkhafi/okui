// SPDX-License-Identifier: Apache-2.0
// Free of Node imports, so the browser bundle can validate a name too.

/** `name` is "<item>/<name>", for example "icon/basic". */
export function assertExampleName(name: string): void {
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name)) throw new Error(`Invalid example name "${name}"`);
}
