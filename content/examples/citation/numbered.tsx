import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Citation } from "@/components/okui/citation";

// The card and the button's name for a screen reader are the same, whatever `label` says.
export default function CitationNumberedExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Numbered</CardTitle>
        <CardDescription>
          `label` writes a number on the button, for an answer that lists its sources below.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm leading-7">
        <p>
          Coffee was first grown in Ethiopia and reached Yemen by the fifteenth century.
          <Citation
            label="1"
            sources={[
              {
                url: "https://coffee-history.example.com/origins",
                title: "Origins of coffee",
                description:
                  "Coffee spread from the Ethiopian highlands to Yemen, where it was first brewed as a drink.",
              },
            ]}
          />
        </p>
      </CardContent>
    </Card>
  );
}
