"use client";

import { useEffect, useState } from "react";

type Row = {
  rank: number;
  lastRank: number;
  entry: number;
  teamName: string;
  manager: string;
  gwPoints: number;
  total: number;
};

export default function LeaguePage() {
  const [leagueId, setLeagueId] = useState(() =>
    typeof window !== "undefined"
      ? (localStorage.getItem("fpl-league") ?? "")
      : "",
  );
  const [leagueName, setLeagueName] = useState("");
  const [standings, setStandings] = useState<Row[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!leagueId) return;
    async function load() {
      const res = await fetch(`/api/league?league=${leagueId}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error);
        setStandings([]);
        return;
      }
      setError("");
      setLeagueName(json.leagueName);
      setStandings(json.standings);
    }
    load();
    const id = setInterval(load, 60000);
    return () => clearInterval(id);
  }, [leagueId]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl p-8">
      <h1 className="text-4xl font-bold">League</h1>
      <p className="mt-2 text-zinc-400">
        Enter your classic league ID — in the URL when you open the league on
        fantasy.premierleague.com.
      </p>
      <input
        value={leagueId}
        onChange={(e) => {
          setLeagueId(e.target.value);
          localStorage.setItem("fpl-league", e.target.value);
        }}
        placeholder="e.g. 123456"
        className="mt-6 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 outline-none focus:border-emerald-400"
      />
      {error && <p className="mt-4 text-red-400">{error}</p>}
      {standings.length > 0 && (
        <div className="mt-8">
          <h2 className="text-2xl font-semibold">{leagueName}</h2>
          <div className="mt-6 flex flex-col gap-2">
            {standings.map((r) => (
              <div
                key={r.entry}
                className="flex items-center justify-between rounded-xl border border-zinc-800 p-4"
              >
                <p className="font-semibold">
                  {r.rank}. {r.teamName}
                  <span className="ml-2 text-sm font-normal text-zinc-400">
                    {r.manager} · GW {r.gwPoints} pts
                    {r.lastRank !== r.rank && (
                      <span
                        className={
                          r.rank < r.lastRank
                            ? "text-emerald-400"
                            : "text-red-400"
                        }
                      >
                        {" "}
                        {r.rank < r.lastRank ? "▲" : "▼"}
                        {Math.abs(r.lastRank - r.rank)}
                      </span>
                    )}
                  </span>
                </p>
                <p className="font-bold text-emerald-400">{r.total}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
