import React, { useMemo } from 'react';
import type { TournamentState } from '@shared/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { motion } from 'framer-motion';
import { Trophy, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
interface LeaderboardTableProps {
  state: TournamentState;
}
export function LeaderboardTable({ state }: LeaderboardTableProps) {
  const rankings = useMemo(() => {
    if (!state?.teams) return [];
    const pointScale = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
    const golfRanks = [...state.teams].sort((a, b) => (state.golfScores[a.id] ?? 999) - (state.golfScores[b.id] ?? 999));
    const cribbageWins: Record<string, number> = {};
    state.cribbageMatches.forEach(m => { cribbageWins[m.winnerId] = (cribbageWins[m.winnerId] || 0) + 1; });
    const cribbageRanks = [...state.teams].sort((a, b) => (cribbageWins[b.id] || 0) - (cribbageWins[a.id] || 0));
    const cornholeValue: Record<string, number> = {};
    state.cornholeMatches.forEach(m => {
      if (m.team1Id) cornholeValue[m.team1Id] = Math.max(cornholeValue[m.team1Id] || 0, m.round);
      if (m.team2Id) cornholeValue[m.team2Id] = Math.max(cornholeValue[m.team2Id] || 0, m.round);
      if (m.winnerId) cornholeValue[m.winnerId] = Math.max(cornholeValue[m.winnerId] || 0, m.round + 1);
    });
    const cornholeRanks = [...state.teams].sort((a, b) => (cornholeValue[b.id] || 0) - (cornholeValue[a.id] || 0));
    return state.teams.map((team) => {
      const gIdx = golfRanks.findIndex(t => t.id === team.id);
      const cIdx = cribbageRanks.findIndex(t => t.id === team.id);
      const chIdx = cornholeRanks.findIndex(t => t.id === team.id);
      const gPts = gIdx < 10 && gIdx !== -1 ? pointScale[gIdx] : 0;
      const cPts = cIdx < 10 && cIdx !== -1 ? pointScale[cIdx] : 0;
      const chPts = chIdx < 10 && chIdx !== -1 ? pointScale[chIdx] : 0;
      return {
        ...team,
        strokes: state.golfScores[team.id] ?? 'N/A',
        cribWins: cribbageWins[team.id] || 0,
        totalPoints: gPts + cPts + chPts
      };
    }).sort((a, b) => b.totalPoints - a.totalPoints);
  }, [state]);
  const topThree = rankings.slice(0, 3);
  return (
    <div className="space-y-12 pb-12">
      {topThree.length >= 3 && (
        <div className="flex justify-center items-end gap-2 md:gap-8 pt-20 px-4">
          <motion.div initial={{ height: 0 }} animate={{ height: 120 }} className="w-24 md:w-32 bg-slate-200 rounded-t-xl flex flex-col items-center justify-end pb-4 relative shadow-inner">
            <div className="absolute -top-16 text-center w-full">
              <img src={topThree[1].avatarUrl} className="w-10 h-10 md:w-16 md:h-16 rounded-full border-4 border-slate-200 mx-auto mb-1" />
              <div className="text-[10px] font-bold line-clamp-1 px-1">{topThree[1].name}</div>
            </div>
            <Trophy className="w-6 h-6 md:w-8 md:h-8 text-slate-400 mb-1" />
            <span className="font-bold text-lg md:text-xl">2nd</span>
          </motion.div>
          <motion.div initial={{ height: 0 }} animate={{ height: 160 }} className="w-24 md:w-32 bg-yellow-100 rounded-t-xl flex flex-col items-center justify-end pb-4 relative shadow-inner">
            <div className="absolute -top-20 text-center w-full">
              <img src={topThree[0].avatarUrl} className="w-14 h-14 md:w-20 md:h-20 rounded-full border-4 border-yellow-200 mx-auto mb-1" />
              <div className="text-[10px] font-bold line-clamp-1 px-1">{topThree[0].name}</div>
            </div>
            <Trophy className="w-8 h-8 md:w-10 md:h-10 text-yellow-500 mb-2 animate-bounce" />
            <span className="font-bold text-xl md:text-2xl">1st</span>
          </motion.div>
          <motion.div initial={{ height: 0 }} animate={{ height: 90 }} className="w-24 md:w-32 bg-amber-50 rounded-t-xl flex flex-col items-center justify-end pb-4 relative shadow-inner">
            <div className="absolute -top-12 text-center w-full">
              <img src={topThree[2].avatarUrl} className="w-8 h-8 md:w-14 md:h-14 rounded-full border-4 border-amber-100 mx-auto mb-1" />
              <div className="text-[10px] font-bold line-clamp-1 px-1">{topThree[2].name}</div>
            </div>
            <Trophy className="w-5 h-5 md:w-6 md:h-6 text-amber-600 mb-1" />
            <span className="font-bold text-sm md:text-lg">3rd</span>
          </motion.div>
        </div>
      )}
      <Card className="border-none shadow-soft overflow-hidden mx-auto max-w-4xl">
        <CardHeader className="bg-slate-50 border-b py-4">
          <CardTitle className="text-xl flex items-center justify-between">
            <span>Overall Standings</span>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="p-1 hover:bg-slate-200 rounded-full transition-colors" aria-label="Point rules">
                    <Info className="w-4 h-4 text-muted-foreground" />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs p-4 space-y-3 bg-white border border-slate-200 shadow-xl rounded-xl z-[100]">
                  <div className="space-y-1">
                    <p className="font-black text-xs uppercase tracking-widest text-winter-blue">Championship Points</p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      Points are awarded based on final rank in each event.
                    </p>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-lg grid grid-cols-2 gap-x-4 gap-y-1 text-[10px] font-bold text-slate-600">
                    <span>🥇 1st: 25pts</span>
                    <span>🥈 2nd: 18pts</span>
                    <span>🥉 3rd: 15pts</span>
                    <span>4th: 12pts</span>
                    <span>5th: 10pts</span>
                    <span>6th: 8pts</span>
                    <span>7th: 6pts</span>
                    <span>8th: 4pts</span>
                    <span>9th: 2pts</span>
                    <span>10th: 1pt</span>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/50">
                <TableHead className="w-16 text-center">Rank</TableHead>
                <TableHead>Team</TableHead>
                <TableHead className="text-right">Golf</TableHead>
                <TableHead className="text-right">Crib</TableHead>
                <TableHead className="text-right">Points</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rankings.map((row, index) => (
                <TableRow
                  key={row.id}
                  className="group transition-colors border-b hover:bg-slate-50/50"
                >
                  <TableCell className="text-center font-bold">
                    {index < 3 ? ['🥇', '🥈', '🥉'][index] : index + 1}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8 border shadow-sm">
                        <AvatarImage src={row.avatarUrl} />
                        <AvatarFallback>{row.name[0]}</AvatarFallback>
                      </Avatar>
                      <div className="font-bold text-foreground line-clamp-1">{row.name}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-xs font-medium">{row.strokes}</TableCell>
                  <TableCell className="text-right tabular-nums text-xs font-medium">{row.cribWins}</TableCell>
                  <TableCell className="text-right">
                    <Badge className="bg-[#1a472a] text-[#d4a373] font-bold min-w-10 justify-center">
                      {row.totalPoints}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {rankings.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground font-bold uppercase text-xs">
                    No data available yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}