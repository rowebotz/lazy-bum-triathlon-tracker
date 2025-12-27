import { Hono } from "hono";
import type { Env } from './core-utils';
import { TournamentEntity } from "./entities";
import { ok, bad, isStr } from './core-utils';
import type { Team } from "@shared/types";
export function triathlonRoutes(app: Hono<{ Bindings: Env }>) {
  const TOURNAMENT_ID = "main-triathlon";
  app.get('/api/tournament', async (c) => {
    const tournament = new TournamentEntity(c.env, TOURNAMENT_ID);
    const state = await tournament.getState();
    return ok(c, state);
  });
  app.post('/api/teams', async (c) => {
    const teamData = (await c.req.json()) as Partial<Team>;
    if (!teamData.name || !teamData.member1) return bad(c, 'Team name and members required');
    const tournament = new TournamentEntity(c.env, TOURNAMENT_ID);
    const newTeam: Team = {
      id: crypto.randomUUID(),
      name: teamData.name,
      member1: teamData.member1,
      member2: teamData.member2 || '',
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(teamData.name)}`
    };
    const updated = await tournament.addTeam(newTeam);
    return ok(c, updated);
  });
  app.post('/api/golf', async (c) => {
    const { teamId, strokes } = (await c.req.json()) as { teamId: string; strokes: number };
    if (!isStr(teamId)) return bad(c, 'Invalid teamId');
    const tournament = new TournamentEntity(c.env, TOURNAMENT_ID);
    const updated = await tournament.updateGolfScore(teamId, strokes);
    return ok(c, updated);
  });
}