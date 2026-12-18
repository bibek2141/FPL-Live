import { Suspense } from "react";
import PlayerList from "./PlayerList";

type Player = {
  id: number;
  web_name: string;
  team: number;
  element_type: number;
  total_points: number;
  now_cost: number;
  form: string;
};

type Team = { id: number; short_name: string };

async function getData() {
  const res = await fetch(
    "https://fantasy.premierleague.com/api/bootstrap-static/",
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error("FPL API failed");
  return res.json();
}

async function Players() {
  const data = await getData();
  const teams = new Map<number, string>(
    data.teams.map((t: Team) => [t.id, t.short_name]),
  );
  const positions = ["", "GK", "DEF", "MID", "FWD"];

  const players = data.elements
    .map((p: Player) => ({
      id: p.id,
      name: p.web_name,
      team: teams.get(p.team) ?? "?",
      position: positions[p.element_type],
      points: p.total_points,
      price: p.now_cost / 10,
      form: p.form,
    }))
    .sort(
      (a: { points: number }, b: { points: number }) => b.points - a.points,
    );

  return <PlayerList players={players} />;
}

export default function Home() {
  return (
    <main className="mx-auto min-h-screen max-w-4xl p-8">
      <h1 className="text-4xl font-bold">FPL Live</h1>
      <p className="mt-2 text-zinc-400">
        Every player, searchable — straight from the official FPL API.
      </p>
      <Suspense
        fallback={<p className="mt-8 text-zinc-400">Loading players…</p>}
      >
        <Players />
      </Suspense>
    </main>
  );
}
