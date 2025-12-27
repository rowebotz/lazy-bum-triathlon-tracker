import React, { useMemo } from 'react';
import type { TournamentState } from '@shared/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { motion } from 'framer-motion';
import { Trophy, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { calculateRankings } from '@shared/scoring';
import { cn } from '@/lib/utils';
interface LeaderboardTableProps {
  state: TournamentState | null;
}
export function LeaderboardTable({ state }: LeaderboardTableProps) {
  const rankings = useMemo(() => {
    return calculateRankings(state);
  }, [state]);
  const topThree = rankings.slice(0, 3);
  if (!state) return null;
  return (
    <div className="space-y-12 pb-12">
      {topThree.length > 0 && (
        <div className="flex justify-center items-end gap-2 md:gap-8 pt-20 px-4">
          {topThree.length > 1 && (
          <motion.div initial={{ height: 0 }} animate={{ height: 120 }} className="w-24 md:w-32 bg-slate-200 rounded-t-xl flex flex-col items-center justify-end pb-4 relative shadow-inner">
            <div className="absolute -top-16 text-center w-full">
              <Avatar className="w-10 h-10 md:w-16 md:h-16 border-4 border-slate-200 mx-auto mb-1">
                <AvatarImage src={topThree[1].avatarUrl} />
                <AvatarFallback>{topThree[1].name[0]}</AvatarFallback>
              </Avatar>
              <div className="text-[10px] font-bold line-clamp-1 px-1">{topThree[1].name}</div>
            </div>
            <Trophy className="w-6 h-6 md:w-8 md:h-8 text-slate-400 mb-1" />
            <span className="font-bold text-lg md:text-xl text-slate-600">2nd</span>
          </motion.div>
          )}
          <motion.div initial={{ height: 0 }} animate={{ height: 160 }} className="w-24 md:w-32 bg-yellow-100 rounded-t-xl flex flex-col items-center justify-end pb-4 relative shadow-inner">
            <div className="absolute -top-20 text-center w-full">
              <Avatar className="w-14 h-14 md:w-20 md:h-20 border-4 border-yellow-200 mx-auto mb-1">
                <AvatarImage src={topThree[0].avatarUrl} />
                <AvatarFallback>{topThree[0].name[0]}</AvatarFallback>
              </Avatar>
              <div className="text-[10px] font-bold line-clamp-1 px-1">{topThree[0].name}</div>
            </div>
            <Trophy className="w-8 h-8 md:w-10 md:h-10 text-yellow-500 mb-2 animate-bounce" />
            <span className="font-bold text-xl md:text-2xl text-yellow-700">1st</span>
          </motion.div>
          {topThree.length > 2 && (
          <motion.div initial={{ height: 0 }} animate={{ height: 90 }} className="w-24 md:w-32 bg-amber-50 rounded-t-xl flex flex-col items-center justify-end pb-4 relative shadow-inner">
            <div className="absolute -top-12 text-center w-full">
              <Avatar className="w-8 h-8 md:w-14 md:h-14 border-4 border-amber-100 mx-auto mb-1">
                <AvatarImage src={topThree[2].avatarUrl} />
                <AvatarFallback>{topThree[2].name[0]}</AvatarFallback>
              </Avatar>
              <div className="text-[10px] font-bold line-clamp-1 px-1">{topThree[2].name}</div>
            </div>
            <Trophy className="w-5 h-5 md:w-6 md:h-6 text-amber-600 mb-1" />
            <span className="font-bold text-sm md:text-lg text-amber-800">3rd</span>
          </motion.div>
          )}
        </div>
      )}
      <Card className="border-none shadow-soft overflow-hidden mx-auto max-w-4xl">
        <CardHeader className="bg-slate-50 border-b py-4">
          <CardTitle className="text-xl flex items-center justify-between">
            <span className="font-black italic uppercase tracking-tighter text-slate-800">Overall Standings</span>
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
                    <span className="text-winter-blue">🥇 1st: 25pts</span>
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
                <TableHead className="w-16 text-center font-black uppercase text-[10px] tracking-widest">Rank</TableHead>
                <TableHead className="font-black uppercase text-[10px] tracking-widest">Team</TableHead>
                <TableHead className="text-right font-black uppercase text-[10px] tracking-widest">Golf</TableHead>
                <TableHead className="text-right font-black uppercase text-[10px] tracking-widest">Crib</TableHead>
                <TableHead className="text-right font-black uppercase text-[10px] tracking-widest">Points</TableHead>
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
                      <div className="font-bold text-foreground line-clamp-1 italic uppercase tracking-tighter">{row.name}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-xs font-medium text-slate-500">{row.strokes}</TableCell>
                  <TableCell className="text-right tabular-nums text-xs font-medium text-slate-500">{row.cribWins}</TableCell>
                  <TableCell className="text-right">
                    <Badge className="bg-winter-blue text-white font-bold min-w-10 justify-center rounded-lg shadow-sm">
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