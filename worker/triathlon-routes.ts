import { Hono } from "hono";
import type { Env } from './core-utils';
import { TournamentEntity } from "./entities";
import { ok, bad, isStr } from './core-utils';
import type { Team, CribbageMatch, TournamentState } from "@shared/types";
export function triathlonRoutes(app: Hono<{ Bindings: Env }>) {
  const TOURNAMENT_ID = "main-triathlon";
  app.get('/api/tournament', async (c) => {
    const tournament = new TournamentEntity(c.env, TOURNAMENT_ID);
    const state = await tournament.getState();
    return ok(c, state);
  });
  app.post('/api/tournament/status', async (c) => {
    const { status } = (await c.req.json()) as { status: TournamentState['status'] };
    if (!status) return bad(c, 'Status required');
    const tournament = new TournamentEntity(c.env, TOURNAMENT_ID);
    const updated = await tournament.setStatus(status);
    return ok(c, updated);
  });
  app.post('/api/tournament/reset', async (c) => {
    const tournament = new TournamentEntity(c.env, TOURNAMENT_ID);
    const updated = await tournament.reset();
    console.warn(`[ADMIN ACTION] Tournament reset at ${new Date().toISOString()}`);
    return ok(c, updated);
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
      avatarUrl: teamData.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(teamData.name)}`
    };
    const updated = await tournament.addTeam(newTeam);
    return ok(c, updated);
  });
  app.patch('/api/teams/:id', async (c) => {
    const id = c.req.param('id');
    const updates = (await c.req.json()) as Partial<Team>;
    if (!id) return bad(c, 'Team ID required');
    const tournament = new TournamentEntity(c.env, TOURNAMENT_ID);
    const updated = await tournament.updateTeam(id, updates);
    return ok(c, updated);
  });
  app.post('/api/golf', async (c) => {
    const { teamId, strokes } = (await c.req.json()) as { teamId: string; strokes: number };
    if (!isStr(teamId)) return bad(c, 'Invalid teamId');
    const tournament = new TournamentEntity(c.env, TOURNAMENT_ID);
    const updated = await tournament.updateGolfScore(teamId, strokes);
    return ok(c, updated);
  });
  app.post('/api/cornhole/generate', async (c) => {
    const tournament = new TournamentEntity(c.env, TOURNAMENT_ID);
    const updated = await tournament.generateCornholeBracket();
    return ok(c, updated);
  });
  app.post('/api/cornhole/match', async (c) => {
    const { matchId, winnerId, score1, score2 } = (await c.req.json()) as {
      matchId: string;
      winnerId: string;
      score1: number;
      score2: number
    };
    if (!isStr(matchId) || !isStr(winnerId)) return bad(c, 'Invalid match data');
    const tournament = new TournamentEntity(c.env, TOURNAMENT_ID);
    const updated = await tournament.updateCornholeMatch(matchId, winnerId, score1, score2);
    return ok(c, updated);
  });
  app.post('/api/cribbage/match', async (c) => {
    const matchData = (await c.req.json()) as Omit<CribbageMatch, 'id' | 'ts'>;
    if (!matchData.team1Id || !matchData.team2Id || !matchData.winnerId) return bad(c, 'Invalid match result');
    const tournament = new TournamentEntity(c.env, TOURNAMENT_ID);
    const match: CribbageMatch = {
      ...matchData,
      id: crypto.randomUUID(),
      ts: Date.now()
    };
    const updated = await tournament.addCribbageMatch(match);
    return ok(c, updated);
  });
}