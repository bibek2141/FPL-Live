export async function GET() {
  const bootstrapRes = await fetch(
    "https://fantasy.premierleague.com/api/bootstrap-static/",
    { cache: "no-store" }
  );
  const bootstrap = await bootstrapRes.json();
  const current = bootstrap.events.find(
    (e: { is_current: boolean }) => e.is_current
  );
  const gw = current?.id ?? 1;

  const liveRes = await fetch(
    `https://fantasy.premierleague.com/api/event/${gw}/live/`,
    { cache: "no-store" }
  );
  const live = await liveRes.json();

  const teams = new Map<number, string>(
    bootstrap.teams.map((t: { id: number; short_name: string }) => [
      t.id,
      t.short_name,
    ])
  );
  const players = new Map<
    number,
    { id: number; web_name: string; team: number }
  >(
    bootstrap.elements.map(
      (p: { id: number; web_name: string; team: number }) => [p.id, p],
    ),
  );

  const scorers = live.elements
    .map(
      (el: {
        id: number;
        stats: { total_points: number; minutes: number };
      }) => {
        const p = players.get(el.id);
        return {
          id: el.id,
          name: p?.web_name ?? "?",
          team: p ? teams.get(p.team) : "?",
          points: el.stats.total_points,
          minutes: el.stats.minutes,
        };
      }
    )
    .filter((s: { minutes: number }) => s.minutes > 0)
    .sort((a: { points: number }, b: { points: number }) => b.points - a.points)
    .slice(0, 30);

  return Response.json({ gw, scorers, updatedAt: new Date().toISOString() });
}