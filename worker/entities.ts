import { IndexedEntity } from "./core-utils";
import type { TournamentState, Team, MiniGolfScore } from "@shared/types";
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
  async setStatus(status: TournamentState['status']): Promise<TournamentState> {
    return this.mutate(s => ({ ...s, status }));
  }
}