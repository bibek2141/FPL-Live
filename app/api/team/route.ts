export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const entryId = searchParams.get("entry");
  if (!entryId)
    return Response.json({ error: "Missing entry id" }, { status: 400 });

  const bootstrapRes = await fetch(
    "https://fantasy.premierleague.com/api/bootstrap-static/",
    { cache: "no-store" },
  );
  const bootstrap = await bootstrapRes.json();
  const current = bootstrap.events.find(
    (e: { is_current: boolean }) => e.is_current,
  );
  const gw = current?.id ?? 1;

  const [picksRes, liveRes, entryRes] = await Promise.all([
    fetch(
      `https://fantasy.premierleague.com/api/entry/${entryId}/event/${gw}/picks/`,
      { cache: "no-store" },
    ),
    fetch(`https://fantasy.premierleague.com/api/event/${gw}/live/`, {
      cache: "no-store",
    }),
    fetch(`https://fantasy.premierleague.com/api/entry/${entryId}/`, {
      cache: "no-store",
    }),
  ]);
  if (!picksRes.ok)
    return Response.json({ error: "Team not found" }, { status: 404 });

  const picks = await picksRes.json();
  const live = await liveRes.json();
  const entry = await entryRes.json();

  const players = new Map<number, { web_name: string; team: number }>(
    bootstrap.elements.map(
      (p: { id: number; web_name: string; team: number }) => [p.id, p],
    ),
  );
  const teams = new Map<number, string>(
    bootstrap.teams.map((t: { id: number; short_name: string }) => [
      t.id,
      t.short_name,
    ]),
  );
  const liveStats = new Map<number, { total_points: number; minutes: number }>(
    live.elements.map(
      (el: {
        id: number;
        stats: { total_points: number; minutes: number };
      }) => [el.id, el.stats],
    ),
  );

  const squad = picks.picks.map(
    (pick: {
      element: number;
      position: number;
      multiplier: number;
      is_captain: boolean;
    }) => {
      const p = players.get(pick.element);
      const stats = liveStats.get(pick.element);
      return {
        id: pick.element,
        name: p?.web_name ?? "?",
        team: p ? teams.get(p.team) : "?",
        position: pick.position,
        multiplier: pick.multiplier,
        isCaptain: pick.is_captain,
        minutes: stats?.minutes ?? 0,
        points: (stats?.total_points ?? 0) * pick.multiplier,
      };
    },
  );

  return Response.json({
    gw,
    teamName: entry.name,
    manager: `${entry.player_first_name} ${entry.player_last_name}`,
    totalPoints: squad.reduce(
      (sum: number, s: { points: number }) => sum + s.points,
      0,
    ),
    squad,
  });
}
