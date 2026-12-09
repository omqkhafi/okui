// SPDX-License-Identifier: Apache-2.0

// A JSON-LD block. It is a server component and ships no JavaScript: the data is inert text in
// the page. `<` is escaped so that no string in the data can close the script element.
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
