export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
export interface Team {
  id: string;
  name: string;
  member1: string;
  member2: string;
  avatarUrl?: string;
}
export interface MiniGolfScore {
  teamId: string;
  strokes: number;
}
export interface CornholeMatch {
  id: string;
  round: number;
  team1Id: string | null; // null for byes or pending
  team2Id: string | null;
  winnerId: string | null;
  score1?: number;
  score2?: number;
}
export interface CribbageMatch {
  id: string;
  team1Id: string;
  team2Id: string;
  winnerId: string;
  score1: number;
  score2: number;
  ts: number;
}
export interface TournamentState {
  id: string;
  teams: Team[];
  golfScores: Record<string, number>; // teamId -> strokes
  cornholeMatches: CornholeMatch[];
  cribbageMatches: CribbageMatch[];
  status: 'registration' | 'active' | 'completed';
}
// For compatibility with template boilerplate if needed
export interface User {
  id: string;
  name: string;
}