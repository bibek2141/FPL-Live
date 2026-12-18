"use client";

import { useEffect, useState } from "react";

type Scorer = {
  id: number;
  name: string;
  team: string;
  points: number;
  minutes: number;
};

export default function LivePage() {
  const [gw, setGw] = useState<number | null>(null);
  const [scorers, setScorers] = useState<Scorer[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string>("");

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/live");
      const data = await res.json();
      setGw(data.gw);
      setScorers(data.scorers);
      setUpdatedAt(new Date(data.updatedAt).toLocaleTimeString());
    }
    load();
    const id = setInterval(load, 60000);
    return () => clearInterval(id);
  }, []);

  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl p-8">
      <h1 className="text-4xl font-bold">Live — Gameweek {gw ?? "…"}</h1>
      <p className="mt-2 text-zinc-400">
        Auto-refreshes every 60 seconds. Last updated {updatedAt || "…"}
      </p>
      <div className="mt-8 flex flex-col gap-2">
        {scorers.map((s, i) => (
          <div
            key={s.id}
            className="flex items-center justify-between rounded-xl border border-zinc-800 p-4"
          >
            <p className="font-semibold">
              {i + 1}. {s.name}
              <span className="ml-2 text-sm font-normal text-zinc-400">
                {s.team} · {s.minutes}&apos;
              </span>
            </p>
            <p className="font-bold text-emerald-400">{s.points} pts</p>
          </div>
        ))}
        {scorers.length === 0 && (
          <p className="text-zinc-400">
            No live points yet — check back when matches kick off.
          </p>
        )}
      </div>
    </main>
  );
}
