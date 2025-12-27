import React, { useState, useMemo, useRef } from 'react';
import type { CornholeMatch, Team } from '@shared/types';
import { api } from '@/lib/api-client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Trophy, Swords, Zap, ChevronRight, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
interface CornholeBracketProps {
  matches: CornholeMatch[];
  teams: Team[];
  onUpdate: () => void;
}
export function CornholeBracket({ matches, teams, onUpdate }: CornholeBracketProps) {
  const [selectedMatch, setSelectedMatch] = useState<CornholeMatch | null>(null);
  const [scores, setScores] = useState({ s1: 0, s2: 0 });
  const scrollRef = useRef<HTMLDivElement>(null);
  const rounds = useMemo(() => {
    const rMap: Record<number, CornholeMatch[]> = {};
    matches.forEach(m => {
      if (!rMap[m.round]) rMap[m.round] = [];
      rMap[m.round].push(m);
    });
    return Object.keys(rMap).sort((a, b) => Number(a) - Number(b)).map(k => rMap[Number(k)]);
  }, [matches]);
  const scrollToRound = (index: number) => {
    if (scrollRef.current) {
      const columnWidth = 256 + 48; // width + gap
      scrollRef.current.scrollTo({ left: index * columnWidth, behavior: 'smooth' });
    }
  };
  const handleMatchClick = (match: CornholeMatch) => {
    if (!match.team1Id || !match.team2Id) return;
    setSelectedMatch(match);
    setScores({ s1: match.score1 || 0, s2: match.score2 || 0 });
  };
  const saveResult = async (winnerId: string) => {
    if (!selectedMatch) return;
    try {
      await api('/api/cornhole/match', {
        method: 'POST',
        body: JSON.stringify({ matchId: selectedMatch.id, winnerId, score1: scores.s1, score2: scores.s2 })
      });
      onUpdate();
      setSelectedMatch(null);
      toast.success('Match result saved');
    } catch (err) {
      toast.error('Failed to save match');
    }
  };
  if (matches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-xl bg-slate-50/50">
        <Swords className="w-12 h-12 text-muted-foreground mb-4 opacity-20" />
        <h3 className="text-lg font-bold">No Bracket Active</h3>
        <p className="text-muted-foreground mb-6">Teams are registered, ready to throw some bags?</p>
        <Button onClick={() => api('/api/cornhole/generate', { method: 'POST' }).then(onUpdate)} className="bg-[#1a472a] text-white font-bold h-12 px-8">
          Generate Tournament Bracket
        </Button>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 md:hidden">
        {rounds.map((_, i) => (
          <Button key={i} variant="outline" size="sm" onClick={() => scrollToRound(i)} className="shrink-0">
            R{i + 1}
          </Button>
        ))}
      </div>
      <div ref={scrollRef} className="overflow-x-auto pb-8 relative scroll-smooth">
        <div className="flex gap-12 min-w-max px-4">
          {rounds.map((roundMatches, rIdx) => (
            <div key={rIdx} className="flex flex-col justify-around gap-8 w-64">
              <h4 className="text-center font-bold text-xs uppercase tracking-widest text-muted-foreground mb-4 bg-slate-100 py-1 rounded">
                {rIdx === rounds.length - 1 ? 'Championship' : `Round ${rIdx + 1}`}
              </h4>
              {roundMatches.sort((a, b) => a.matchIndex - b.matchIndex).map((match, mIdx) => {
                const t1 = teams.find(t => t.id === match.team1Id);
                const t2 = teams.find(t => t.id === match.team2Id);
                const isFinished = !!match.winnerId;
                return (
                  <motion.div
                    key={match.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: rIdx * 0.1 + mIdx * 0.05 }}
                    className="relative"
                  >
                    <Card
                      className={`cursor-pointer transition-all hover:ring-2 hover:ring-[#d4a373] group ${isFinished ? 'bg-slate-50' : 'bg-white shadow-soft border-l-4 border-l-[#1a472a]'}`}
                      onClick={() => handleMatchClick(match)}
                    >
                      <CardContent className="p-3 space-y-2 relative">
                        {isFinished && <Trophy className="absolute -top-2 -right-2 w-5 h-5 text-yellow-500 bg-white rounded-full p-0.5 shadow-sm border" />}
                        <div className={`flex items-center justify-between text-sm ${match.winnerId === t1?.id ? 'font-bold text-[#1a472a]' : 'text-slate-600'}`}>
                          <span className="truncate max-w-[120px]">{t1?.name || (rIdx === 0 ? 'BYE' : 'TBD')}</span>
                          <span className="tabular-nums font-mono bg-slate-100 px-1.5 rounded">{match.score1 ?? '-'}</span>
                        </div>
                        <div className="h-px bg-slate-100" />
                        <div className={`flex items-center justify-between text-sm ${match.winnerId === t2?.id ? 'font-bold text-[#1a472a]' : 'text-slate-600'}`}>
                          <span className="truncate max-w-[120px]">{t2?.name || (rIdx === 0 ? 'BYE' : 'TBD')}</span>
                          <span className="tabular-nums font-mono bg-slate-100 px-1.5 rounded">{match.score2 ?? '-'}</span>
                        </div>
                      </CardContent>
                    </Card>
                    {rIdx < rounds.length - 1 && (
                      <div className="absolute top-1/2 -right-12 w-12 h-px bg-slate-200 -z-10" />
                    )}
                  </motion.div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <Dialog open={!!selectedMatch} onOpenChange={() => setSelectedMatch(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">Record Result</DialogTitle>
            <DialogDescription>Enter the final bag toss scores and declare the winner to advance the bracket.</DialogDescription>
          </DialogHeader>
          {selectedMatch && (
            <div className="grid grid-cols-2 gap-6 pt-4">
              {[
                { id: selectedMatch.team1Id, name: teams.find(t => t.id === selectedMatch.team1Id)?.name, score: scores.s1, key: 's1' as const },
                { id: selectedMatch.team2Id, name: teams.find(t => t.id === selectedMatch.team2Id)?.name, score: scores.s2, key: 's2' as const }
              ].map(team => (
                <div key={team.id || 'tbd'} className="space-y-3 text-center">
                  <div className="font-bold text-sm h-8 flex items-center justify-center line-clamp-1">{team.name}</div>
                  <Input
                    type="number"
                    value={team.score}
                    onChange={e => setScores(s => ({ ...s, [team.key]: parseInt(e.target.value) || 0 }))}
                    className="text-center text-2xl font-bold h-16"
                  />
                  <Button
                    disabled={!team.id}
                    className="w-full font-bold bg-[#1a472a] text-white"
                    onClick={() => saveResult(team.id!)}
                  >
                    Winner
                  </Button>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}