export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const leagueId = searchParams.get("league");
  if (!leagueId)
    return Response.json({ error: "Missing league id" }, { status: 400 });

  const res = await fetch(
    `https://fantasy.premierleague.com/api/leagues-classic/${leagueId}/standings/`,
    { cache: "no-store" },
  );
  if (!res.ok)
    return Response.json({ error: "League not found" }, { status: 404 });

  const data = await res.json();
  const standings = data.standings.results.map(
    (r: {
      rank: number;
      last_rank: number;
      entry: number;
      entry_name: string;
      player_name: string;
      event_total: number;
      total: number;
    }) => ({
      rank: r.rank,
      lastRank: r.last_rank,
      entry: r.entry,
      teamName: r.entry_name,
      manager: r.player_name,
      gwPoints: r.event_total,
      total: r.total,
    }),
  );

  return Response.json({ leagueName: data.league.name, standings });
}
