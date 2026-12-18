"use client";

import { useState } from "react";

type Player = {
  id: number;
  name: string;
  team: string;
  position: string;
  points: number;
  price: number;
  form: string;
};

export default function PlayerList({ players }: { players: Player[] }) {
  const [search, setSearch] = useState("");
  const [position, setPosition] = useState("ALL");

  const filtered = players
    .filter((p) => position === "ALL" || p.position === position)
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    .slice(0, 30);

  return (
    <div>
      <div className="mt-8 flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search players..."
          className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 outline-none focus:border-emerald-400"
        />
        {["ALL", "GK", "DEF", "MID", "FWD"].map((pos) => (
          <button
            key={pos}
            onClick={() => setPosition(pos)}
            className={
              position === pos
                ? "cursor-pointer rounded-full bg-emerald-400 px-4 py-2 font-medium text-zinc-950"
                : "cursor-pointer rounded-full border border-zinc-700 px-4 py-2 hover:border-zinc-400"
            }
          >
            {pos}
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-col gap-2">
        {filtered.map((p, i) => (
          <div
            key={p.id}
            className="flex items-center justify-between rounded-xl border border-zinc-800 p-4"
          >
            <p className="font-semibold">
              {i + 1}. {p.name}
              <span className="ml-2 text-sm font-normal text-zinc-400">
                {p.team} · {p.position} · £{p.price.toFixed(1)}m · form {p.form}
              </span>
            </p>
            <p className="font-bold text-emerald-400">{p.points} pts</p>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-zinc-400">No players match.</p>
        )}
      </div>
    </div>
  );
}
