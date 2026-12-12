"use client";

import { useState } from "react";

import { Card, CardContent } from "@/components/okui/card";
import { HeatmapChart } from "@/components/okui/heatmap-chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

type Day = { commits: number; pulls: number; reviews: number; repo: string };

const REPOS = ["design-tokens", "registry", "docs"];

// A year of activity, quiet at the weekend and busy in the week. Stand in your own data here.
function activityOf(year: number) {
  const days: Record<string, Day> = {};
  for (let day = 0; day < 365; day += 1) {
    const date = new Date(Date.UTC(year, 0, 1 + day));
    const noise = Math.abs(Math.sin((day + year) * 12.9898) * 43758.5453) % 1;
    const weekend = date.getUTCDay() === 0 || date.getUTCDay() === 6;
    if (noise > (weekend ? 0.35 : 0.8)) continue;
    const commits = Math.ceil(noise * (weekend ? 3 : 8));
    days[date.toISOString().slice(0, 10)] = {
      commits,
      pulls: Math.round(commits / 2),
      reviews: Math.round(commits / 3),
      repo: REPOS[day % REPOS.length]!,
    };
  }
  return days;
}

const YEARS = ["2025", "2024", "2023"];
const byYear = Object.fromEntries(YEARS.map((year) => [year, activityOf(Number(year))]));
const sum = (day: Day) => day.commits + day.pulls + day.reviews;
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

// In a card: a total and a switch of years above, the chosen day written out below.
export default function HeatmapChartContextExample() {
  const [year, setYear] = useState("2025");
  const [chosen, setChosen] = useState<string | null>("2025-03-18");

  const days = byYear[year]!;
  const total = Object.values(days).reduce((all, day) => all + sum(day), 0);
  const data = Object.fromEntries(Object.entries(days).map(([date, day]) => [date, sum(day)]));
  const day = chosen ? days[chosen] : undefined;
  const title = chosen
    ? new Intl.DateTimeFormat("en", {
        weekday: "long",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
      }).format(new Date(chosen))
    : "";

  return (
    <Card className="w-full max-w-4xl">
      <CardContent className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <p className="text-muted-foreground">
            <strong className="font-medium text-foreground">
              {total.toLocaleString("en")} contributions
            </strong>{" "}
            in {year}
          </p>
          <ToggleGroup
            variant="outline"
            spacing={0}
            aria-label="Year"
            value={[year]}
            deselectable={false}
            onValueChange={([next]) => {
              if (!next) return;
              setYear(next);
              setChosen(`${next}-03-18`);
            }}
          >
            {YEARS.map((item) => (
              <ToggleGroupItem key={item} value={item}>
                {item}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <HeatmapChart
          data={data}
          year={Number(year)}
          selectable
          value={chosen}
          onValueChange={setChosen}
          format={(value) => `${value} contributions`}
          aria-label="Contributions"
        />
        <p className="min-h-6 border-t border-border pt-4 text-sm text-muted-foreground">
          {day
            ? `${title}: ${count(day.commits, "commit", "commits")}, ${count(day.pulls, "pull request", "pull requests")} and ${count(day.reviews, "review", "reviews")}, mostly in ${day.repo}.`
            : "Choose a day to see what happened on it."}
        </p>
      </CardContent>
    </Card>
  );
}
