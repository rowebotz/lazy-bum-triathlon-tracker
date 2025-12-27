import { IndexedEntity } from "./core-utils";
import type { TournamentState, Team, CornholeMatch, CribbageMatch } from "@shared/types";
export class TournamentEntity extends IndexedEntity<TournamentState> {
  static readonly entityName = "tournament";
  static readonly indexName = "tournaments";
  static readonly initialState: TournamentState = {
    id: "main-triathlon",
    teams: [],
    golfScores: {},
    cornholeMatches: [],
    cribbageMatches: [],
    status: 'registration'
  };
  async addTeam(team: Team): Promise<TournamentState> {
    return this.mutate(s => ({
      ...s,
      teams: [...s.teams, team]
    }));
  }
  async updateTeam(teamId: string, updates: Partial<Team>): Promise<TournamentState> {
    return this.mutate(s => {
      const teamIndex = s.teams.findIndex(t => t.id === teamId);
      if (teamIndex === -1) return s;
      const updatedTeams = [...s.teams];
      updatedTeams[teamIndex] = { ...updatedTeams[teamIndex], ...updates };
      return { ...s, teams: updatedTeams };
    });
  }
  async updateGolfScore(teamId: string, strokes: number): Promise<TournamentState> {
    return this.mutate(s => ({
      ...s,
      golfScores: {
        ...s.golfScores,
        [teamId]: strokes
      }
    }));
  }
  async generateCornholeBracket(): Promise<TournamentState> {
    return this.mutate(s => {
      const teams = [...s.teams].sort(() => Math.random() - 0.5);
      const teamCount = teams.length;
      if (teamCount < 2) return s;
      const powerOf2 = Math.ceil(Math.log2(teamCount));
      const totalParticipants = Math.pow(2, powerOf2);
      const roundMatches: CornholeMatch[][] = [];
      for (let r = 0; r < powerOf2; r++) {
        const matchesInRound = Math.pow(2, powerOf2 - r - 1);
        const currentRound: CornholeMatch[] = [];
        for (let i = 0; i < matchesInRound; i++) {
          currentRound.push({
            id: `ch-r${r}-m${i}`,
            round: r,
            matchIndex: i,
            team1Id: null,
            team2Id: null,
            winnerId: null,
          });
        }
        roundMatches.push(currentRound);
      }
      for (let r = 0; r < powerOf2 - 1; r++) {
        for (let i = 0; i < roundMatches[r].length; i++) {
          const nextMatchIndex = Math.floor(i / 2);
          roundMatches[r][i].nextMatchId = roundMatches[r + 1][nextMatchIndex].id;
        }
      }
      const firstRound = roundMatches[0];
      for (let i = 0; i < totalParticipants / 2; i++) {
        const t1 = teams[i * 2] || null;
        const t2 = teams[i * 2 + 1] || null;
        firstRound[i].team1Id = t1?.id || null;
        firstRound[i].team2Id = t2?.id || null;
        if (t1 && !t2) firstRound[i].winnerId = t1.id;
        if (!t1 && t2) firstRound[i].winnerId = t2.id;
      }
      const allMatches = roundMatches.flat();
      this.resolveWinners(allMatches);
      return { ...s, cornholeMatches: allMatches, status: 'active' };
    });
  }
  private resolveWinners(matches: CornholeMatch[]) {
    let changed = true;
    while (changed) {
      changed = false;
      for (const m of matches) {
        if (m.nextMatchId) {
          const nextMatch = matches.find(nm => nm.id === m.nextMatchId);
          if (nextMatch) {
            const isTeam1Slot = m.matchIndex % 2 === 0;
            const currentParticipant = isTeam1Slot ? nextMatch.team1Id : nextMatch.team2Id;
            const expectedParticipant = m.winnerId;
            if (currentParticipant !== expectedParticipant) {
              if (isTeam1Slot) {
                nextMatch.team1Id = expectedParticipant;
              } else {
                nextMatch.team2Id = expectedParticipant;
              }
              nextMatch.winnerId = null;
              nextMatch.score1 = undefined;
              nextMatch.score2 = undefined;
              changed = true;
            }
          }
        }
      }
    }
  }
  async updateCornholeMatch(matchId: string, winnerId: string, s1: number, s2: number): Promise<TournamentState> {
    return this.mutate(s => {
      const matches = [...s.cornholeMatches];
      const matchIdx = matches.findIndex(m => m.id === matchId);
      if (matchIdx === -1) return s;
      matches[matchIdx] = { ...matches[matchIdx], winnerId, score1: s1, score2: s2 };
      this.resolveWinners(matches);
      return { ...s, cornholeMatches: matches };
    });
  }
  async addCribbageMatch(match: CribbageMatch): Promise<TournamentState> {
    return this.mutate(s => ({
      ...s,
      cribbageMatches: [match, ...s.cribbageMatches]
    }));
  }
  async setStatus(status: TournamentState['status']): Promise<TournamentState> {
    return this.mutate(s => ({ ...s, status }));
  }
  async reset(): Promise<TournamentState> {
    const freshState = { ...TournamentEntity.initialState, id: this.id };
    await this.save(freshState);
    return freshState;
  }
}