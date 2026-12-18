"use client";

import { useEffect, useState } from "react";

type SquadPlayer = {
  id: number; name: string; team: string; position: number;
  multiplier: number; isCaptain: boolean; minutes: number; points: number;
};
type TeamData = { gw: number; teamName: string; manager: string; totalPoints: number; squad: SquadPlayer[] };

export default function TeamPage() {
  const [entryId, setEntryId] = useState(() =>
    typeof window !== "undefined"
      ? (localStorage.getItem("fpl-entry") ?? "")
      : "",
  );
  const [data, setData] = useState<TeamData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!entryId) return;
    async function load() {
      const res = await fetch(`/api/team?entry=${entryId}`);
      const json = await res.json();
      if (!res.ok) { setError(json.error); setData(null); return; }
      setError(""); setData(json);
    }
    load();
    const id = setInterval(load, 60000);
    return () => clearInterval(id);
  }, [entryId]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl p-8">
      <h1 className="text-4xl font-bold">My Team</h1>
      <p className="mt-2 text-zinc-400">
        Enter your FPL team ID : find it in your Points page URL on fantasy.premierleague.com.
      </p>
      <input
        value={entryId}
        onChange={(e) => {
          setEntryId(e.target.value);
          localStorage.setItem("fpl-entry", e.target.value);
        }}
        placeholder="e.g. 1234567"
        className="mt-6 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 outline-none focus:border-emerald-400"
      />
      {error && <p className="mt-4 text-red-400">{error}</p>}
      {data && (
        <div className="mt-8">
          <h2 className="text-2xl font-semibold">
            {data.teamName} <span className="text-base font-normal text-zinc-400">GW{data.gw} · {data.manager}</span>
          </h2>
          <p className="mt-1 text-3xl font-bold text-emerald-400">{data.totalPoints} pts</p>
          <div className="mt-6 flex flex-col gap-2">
            {data.squad.map((s) => (
              <div key={s.id} className={`flex items-center justify-between rounded-xl border p-4 ${s.position > 11 ? "border-zinc-900 opacity-50" : "border-zinc-800"}`}>
                <p className="font-semibold">
                  {s.name}{s.isCaptain && " (C)"}
                  <span className="ml-2 text-sm font-normal text-zinc-400">{s.team} · {s.minutes}&apos;</span>
                </p>
                <p className="font-bold text-emerald-400">{s.points} pts</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}