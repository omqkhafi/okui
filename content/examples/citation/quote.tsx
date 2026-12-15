import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Citation, type CitationSource } from "@/components/okui/citation";

const SOURCES: CitationSource[] = [
  {
    url: "https://archaeology.example.net/food",
    title: "Archaeology of food",
    quote:
      "Pots of honey found in the tombs of the pharaohs were more than three thousand years old, and still safe to eat.",
  },
];

// The card shows the passage as a quotation, and the link opens the page with it marked.
export default function CitationQuoteExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>The passage behind a claim</CardTitle>
        <CardDescription>
          Give a source a `quote` and the card shows it word for word. The link carries a text
          fragment, so the page opens with that passage marked.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm leading-7">
        <p>
          Honey found in Egyptian tombs was still edible after thousands of years.
          <Citation sources={SOURCES} />
        </p>
      </CardContent>
    </Card>
  );
}
