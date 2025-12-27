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
      // Determine number of rounds (power of 2)
      const powerOf2 = Math.ceil(Math.log2(teamCount));
      const totalParticipants = Math.pow(2, powerOf2);
      const matches: CornholeMatch[] = [];
      // Create matches for all rounds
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
      // Link matches to next rounds
      for (let r = 0; r < powerOf2 - 1; r++) {
        for (let i = 0; i < roundMatches[r].length; i++) {
          const nextMatchIndex = Math.floor(i / 2);
          roundMatches[r][i].nextMatchId = roundMatches[r + 1][nextMatchIndex].id;
        }
      }
      // Seed first round
      const firstRound = roundMatches[0];
      for (let i = 0; i < totalParticipants / 2; i++) {
        const t1 = teams[i * 2] || null;
        const t2 = teams[i * 2 + 1] || null;
        firstRound[i].team1Id = t1?.id || null;
        firstRound[i].team2Id = t2?.id || null;
        // Auto-advance byes
        if (t1 && !t2) firstRound[i].winnerId = t1.id;
        if (!t1 && t2) firstRound[i].winnerId = t2.id;
      }
      // Advance byes to subsequent rounds automatically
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
        if (m.winnerId && m.nextMatchId) {
          const nextMatch = matches.find(nm => nm.id === m.nextMatchId);
          if (nextMatch) {
            const isTeam1 = m.matchIndex % 2 === 0;
            if (isTeam1 && nextMatch.team1Id !== m.winnerId) {
              nextMatch.team1Id = m.winnerId;
              changed = true;
            } else if (!isTeam1 && nextMatch.team2Id !== m.winnerId) {
              nextMatch.team2Id = m.winnerId;
              changed = true;
            }
            // If the next match now has only one team, it's a bye advance
            if (nextMatch.team1Id && !nextMatch.team2Id && nextMatch.round > 0) {
               // Logic for higher rounds could be complex, keeping it simple for now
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
}