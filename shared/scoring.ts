import type { TournamentState, Team } from './types';
export interface RankedTeam extends Team {
  strokes: number | 'N/A';
  cribWins: number;
  cornholeRank: number;
  golfPoints: number;
  cribPoints: number;
  cornholePoints: number;
  totalPoints: number;
}
export function calculateRankings(state: TournamentState | null): RankedTeam[] {
  if (!state || !state.teams || state.teams.length === 0) return [];
  const pointScale = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
  // 1. Golf Ranks (Low score wins)
  // Only teams with recorded scores get points
  const golfTeams = state.teams.filter(t => state.golfScores[t.id] !== undefined && state.golfScores[t.id] > 0);
  const golfSorted = [...golfTeams].sort((a, b) => (state.golfScores[a.id] ?? 999) - (state.golfScores[b.id] ?? 999));
  // 2. Cribbage Ranks (Most wins)
  const cribbageWins: Record<string, number> = {};
  state.cribbageMatches.forEach(m => {
    cribbageWins[m.winnerId] = (cribbageWins[m.winnerId] || 0) + 1;
  });
  const cribbageTeams = state.teams.filter(t => (cribbageWins[t.id] || 0) > 0);
  const cribbageSorted = [...cribbageTeams].sort((a, b) => (cribbageWins[b.id] || 0) - (cribbageWins[a.id] || 0));
  // 3. Cornhole Ranks (Deepest round reached)
  const cornholeValue: Record<string, number> = {};
  state.cornholeMatches.forEach(m => {
    if (m.team1Id) cornholeValue[m.team1Id] = Math.max(cornholeValue[m.team1Id] || 0, m.round);
    if (m.team2Id) cornholeValue[m.team2Id] = Math.max(cornholeValue[m.team2Id] || 0, m.round);
    if (m.winnerId) cornholeValue[m.winnerId] = Math.max(cornholeValue[m.winnerId] || 0, m.round + 1);
  });
  const cornholeTeams = state.teams.filter(t => cornholeValue[t.id] !== undefined);
  const cornholeSorted = [...cornholeTeams].sort((a, b) => (cornholeValue[b.id] || 0) - (cornholeValue[a.id] || 0));
  return state.teams.map(team => {
    const gIdx = golfSorted.findIndex(t => t.id === team.id);
    const cIdx = cribbageSorted.findIndex(t => t.id === team.id);
    const chIdx = cornholeSorted.findIndex(t => t.id === team.id);
    const gPts = gIdx !== -1 && gIdx < 10 ? pointScale[gIdx] : 0;
    const cPts = cIdx !== -1 && cIdx < 10 ? pointScale[cIdx] : 0;
    const chPts = chIdx !== -1 && chIdx < 10 ? pointScale[chIdx] : 0;
    return {
      ...team,
      strokes: state.golfScores[team.id] ?? 'N/A',
      cribWins: cribbageWins[team.id] || 0,
      cornholeRank: cornholeValue[team.id] || 0,
      golfPoints: gPts,
      cribPoints: cPts,
      cornholePoints: chPts,
      totalPoints: gPts + cPts + chPts
    };
  }).sort((a, b) => b.totalPoints - a.totalPoints);
}