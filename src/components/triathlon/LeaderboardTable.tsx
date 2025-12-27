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
    // Phase 1 Logic: Rank by Mini Golf strokes (lowest wins)
    // Championship Points = 25 for 1st, 18 for 2nd, 15 for 3rd, 12, 10, 8, 6, 4, 2, 1
    const pointScale = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
    const sortedByGolf = [...state.teams].sort((a, b) => {
      const scoreA = state.golfScores[a.id] ?? 999;
      const scoreB = state.golfScores[b.id] ?? 999;
      return scoreA - scoreB;
    });
    return sortedByGolf.map((team, index) => {
      const strokes = state.golfScores[team.id] ?? 'N/A';
      const points = index < pointScale.length ? pointScale[index] : 0;
      return {
        ...team,
        rank: index + 1,
        strokes,
        points
      };
    });
  }, [state]);
  return (
    <Card className="border-none shadow-soft">
      <CardHeader className="bg-slate-50 border-b">
        <CardTitle className="text-xl flex items-center justify-between">
          <span>Current Triathlon Standings</span>
          <Badge variant="outline" className="bg-white">Official</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent bg-slate-50/50">
              <TableHead className="w-16 text-center">Rank</TableHead>
              <TableHead>Team</TableHead>
              <TableHead className="text-right">Golf Strokes</TableHead>
              <TableHead className="text-right">Championship Points</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rankings.map((row) => (
              <TableRow key={row.id} className="group transition-colors hover:bg-slate-50/50">
                <TableCell className="text-center font-bold">
                  {row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : row.rank}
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
                <TableCell className="text-right tabular-nums font-medium">{row.strokes}</TableCell>
                <TableCell className="text-right">
                  <Badge className="bg-[#1a472a] hover:bg-[#1a472a] text-[#d4a373] font-bold min-w-8 justify-center">
                    {row.points}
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