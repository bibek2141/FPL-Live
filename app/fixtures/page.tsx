import { Suspense } from "react";

type Fixture = {
  id: number;
  event: number;
  team_h: number;
  team_a: number;
  team_h_score: number | null;
  team_a_score: number | null;
  kickoff_time: string;
  started: boolean;
  finished: boolean;
  minutes: number;
};

async function getFixtures() {
  const [bootstrapRes, fixturesRes] = await Promise.all([
    fetch("https://fantasy.premierleague.com/api/bootstrap-static/", {
      cache: "no-store",
    }),
    fetch("https://fantasy.premierleague.com/api/fixtures/", {
      cache: "no-store",
    }),
  ]);
  const bootstrap = await bootstrapRes.json();
  const fixtures: Fixture[] = await fixturesRes.json();
  return { bootstrap, fixtures };
}

async function FixtureList() {
  const { bootstrap, fixtures } = await getFixtures();
  const teams = new Map<number, string>(
    bootstrap.teams.map((t: { id: number; short_name: string }) => [
      t.id,
      t.short_name,
    ]),
  );
  const currentEvent = bootstrap.events.find(
    (e: { is_current: boolean }) => e.is_current,
  );
  const nextEvent = bootstrap.events.find(
    (e: { is_next: boolean }) => e.is_next,
  );
  const gw = currentEvent?.id ?? nextEvent?.id;
  const gwFixtures = fixtures.filter((f) => f.event === gw);

  return (
    <div className="mt-8 flex flex-col gap-2">
      <h2 className="text-xl font-semibold">Gameweek {gw}</h2>
      {gwFixtures.map((f) => (
        <div
          key={f.id}
          className="flex items-center justify-between rounded-xl border border-zinc-800 p-4"
        >
          <p className="font-semibold">
            {teams.get(f.team_h)} vs {teams.get(f.team_a)}
          </p>
          <p className="text-zinc-400">
            {f.finished
              ? `FT ${f.team_h_score} - ${f.team_a_score}`
              : f.started
                ? `${f.minutes}' ${f.team_h_score} - ${f.team_a_score}`
                : new Date(f.kickoff_time).toLocaleString([], {
                    weekday: "short",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function FixturesPage() {
  return (
    <main className="mx-auto min-h-screen max-w-4xl p-8">
      <h1 className="text-4xl font-bold">Fixtures</h1>
      <Suspense fallback={<p className="mt-8 text-zinc-400">Loading…</p>}>
        <FixtureList />
      </Suspense>
    </main>
  );
}
