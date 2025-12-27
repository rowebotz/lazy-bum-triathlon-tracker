import React, { useMemo } from 'react';
import type { TournamentState, Team } from '@shared/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
interface LeaderboardTableProps {
  state: TournamentState;
}
export function LeaderboardTable({ state }: LeaderboardTableProps) {
  const rankings = useMemo(() => {
    const pointScale = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
    // 1. Golf Scores (Lowest strokes wins)
    const golfRanks = [...state.teams]
      .sort((a, b) => (state.golfScores[a.id] ?? 999) - (state.golfScores[b.id] ?? 999));
    // 2. Cribbage Wins
    const cribbageWins: Record<string, number> = {};
    state.cribbageMatches.forEach(m => {
      cribbageWins[m.winnerId] = (cribbageWins[m.winnerId] || 0) + 1;
    });
    const cribbageRanks = [...state.teams]
      .sort((a, b) => (cribbageWins[b.id] || 0) - (cribbageWins[a.id] || 0));
    // 3. Cornhole Progress (Highest round reached + winner check)
    const cornholeValue: Record<string, number> = {};
    state.cornholeMatches.forEach(m => {
      if (m.team1Id) cornholeValue[m.team1Id] = Math.max(cornholeValue[m.team1Id] || 0, m.round);
      if (m.team2Id) cornholeValue[m.team2Id] = Math.max(cornholeValue[m.team2Id] || 0, m.round);
      if (m.winnerId) cornholeValue[m.winnerId] = Math.max(cornholeValue[m.winnerId] || 0, m.round + 1);
    });
    const cornholeRanks = [...state.teams]
      .sort((a, b) => (cornholeValue[b.id] || 0) - (cornholeValue[a.id] || 0));
    return state.teams.map((team) => {
      const gIdx = golfRanks.findIndex(t => t.id === team.id);
      const cIdx = cribbageRanks.findIndex(t => t.id === team.id);
      const chIdx = cornholeRanks.findIndex(t => t.id === team.id);
      const gPoints = gIdx < pointScale.length ? pointScale[gIdx] : 0;
      const cPoints = cIdx < pointScale.length ? pointScale[cIdx] : 0;
      const chPoints = chIdx < pointScale.length ? pointScale[chIdx] : 0;
      const totalPoints = gPoints + cPoints + chPoints;
      const strokes = state.golfScores[team.id] ?? 'N/A';
      return {
        ...team,
        strokes,
        cribWins: cribbageWins[team.id] || 0,
        totalPoints
      };
    }).sort((a, b) => b.totalPoints - a.totalPoints);
  }, [state]);
  return (
    <Card className="border-none shadow-soft">
      <CardHeader className="bg-slate-50 border-b">
        <CardTitle className="text-xl flex items-center justify-between">
          <span>Overall Rankings</span>
          <Badge variant="outline" className="bg-white">Official Live Feed</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/50">
              <TableHead className="w-16 text-center">Rank</TableHead>
              <TableHead>Team</TableHead>
              <TableHead className="text-right">Golf</TableHead>
              <TableHead className="text-right">Crib Wins</TableHead>
              <TableHead className="text-right">Total Points</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rankings.map((row, index) => (
              <TableRow key={row.id} className="group transition-colors hover:bg-slate-50/50">
                <TableCell className="text-center font-bold">
                  {index + 1 === 1 ? '🥇' : index + 1 === 2 ? '🥈' : index + 1 === 3 ? '🥉' : index + 1}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8 border">
                      <AvatarImage src={row.avatarUrl} />
                      <AvatarFallback>{row.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-bold text-foreground">{row.name}</div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider">{row.member1} & {row.member2}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right tabular-nums">{row.strokes}</TableCell>
                <TableCell className="text-right tabular-nums">{row.cribWins}</TableCell>
                <TableCell className="text-right">
                  <Badge className="bg-[#1a472a] hover:bg-[#1a472a] text-[#d4a373] font-bold min-w-10 justify-center">
                    {row.totalPoints}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {rankings.length === 0 && (
          <div className="p-12 text-center text-muted-foreground">
            No teams registered yet.
          </div>
        )}
      </CardContent>
    </Card>
  );
}