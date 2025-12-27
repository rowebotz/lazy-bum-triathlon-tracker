import React, { useState, useMemo, useRef } from 'react';
import type { CornholeMatch, Team } from '@shared/types';
import { api } from '@/lib/api-client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Trophy, Swords, Zap, ChevronRight, ChevronLeft, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
interface CornholeBracketProps {
  matches: CornholeMatch[];
  teams: Team[];
  onUpdate: () => void;
}
export function CornholeBracket({ matches, teams, onUpdate }: CornholeBracketProps) {
  const [selectedMatch, setSelectedMatch] = useState<CornholeMatch | null>(null);
  const [scores, setScores] = useState({ s1: 0, s2: 0 });
  const [isGenerating, setIsGenerating] = useState(false);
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
      const container = scrollRef.current.querySelector('[data-bracket-rounds-container]');
      const col = container?.children[index] as HTMLElement;
      if (col) {
        scrollRef.current.scrollTo({ left: col.offsetLeft - 32, behavior: 'smooth' });
      }
    }
  };
  const handleMatchClick = (match: CornholeMatch) => {
    if (!match.team1Id && !match.team2Id) {
      toast.info("Waiting for results from previous round...");
      return;
    }
    setSelectedMatch(match);
    setScores({ s1: match.score1 || 0, s2: match.score2 || 0 });
  };
  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      await api('/api/cornhole/generate', { method: 'POST' });
      onUpdate();
      toast.success('Bracket generated successfully!');
    } catch (err) {
      toast.error('Failed to generate bracket');
    } finally {
      setIsGenerating(false);
    }
  };
  const saveResult = async (winnerId: string) => {
    if (!selectedMatch) return;
    try {
      await api('/api/cornhole/match', {
        method: 'POST',
        body: JSON.stringify({
          matchId: selectedMatch.id,
          winnerId,
          score1: scores.s1,
          score2: scores.s2
        })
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
      <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-3xl bg-winter-blue/5 border-winter-blue/20">
        <Swords className="w-16 h-16 text-winter-blue mb-4 opacity-20" />
        <h3 className="text-xl font-black italic uppercase tracking-tighter text-winter-blue">No Bracket Active</h3>
        <p className="text-slate-500 font-bold mb-8 text-center max-w-xs">Register teams first, then generate the winter gauntlet.</p>
        <Button 
          onClick={handleGenerate} 
          disabled={isGenerating}
          className="bg-winter-blue hover:bg-blue-700 text-white font-black h-14 px-10 rounded-2xl shadow-xl italic uppercase text-lg"
        >
          {isGenerating ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : null}
          {isGenerating ? "Generating..." : "Generate Bracket"}
        </Button>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 overflow-x-auto pb-4 md:hidden no-scrollbar">
        {rounds.map((_, i) => (
          <Button key={i} variant="outline" size="sm" onClick={() => scrollToRound(i)} className="shrink-0 rounded-xl font-bold bg-white border-winter-blue/20 text-winter-blue">
            Round {i + 1}
          </Button>
        ))}
      </div>
      <div ref={scrollRef} className="overflow-x-auto pb-8 relative scroll-smooth no-scrollbar">
        <div data-bracket-rounds-container className="flex gap-8 min-w-max px-4">
          {rounds.map((roundMatches, rIdx) => (
            <div key={rIdx} className="flex flex-col justify-around gap-12 w-64">
              <div className="text-center py-2 bg-winter-blue text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm">
                {rIdx === rounds.length - 1 ? 'Championship' : `Round ${rIdx + 1}`}
              </div>
              {roundMatches.sort((a, b) => a.matchIndex - b.matchIndex).map((match, mIdx) => {
                const t1 = teams.find(t => t.id === match.team1Id);
                const t2 = teams.find(t => t.id === match.team2Id);
                const isFinished = !!match.winnerId;
                const isReady = !!match.team1Id && !!match.team2Id;
                const isBye = (!!match.team1Id && !match.team2Id && rIdx === 0) || (!match.team1Id && !!match.team2Id && rIdx === 0);
                return (
                  <motion.div
                    key={match.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: rIdx * 0.05 + mIdx * 0.02 }}
                    className="relative group"
                  >
                    <Card
                      className={cn(
                        "cursor-pointer transition-all duration-300 rounded-2xl border-2 hover:scale-[1.02] active:scale-[0.98]",
                        isFinished
                          ? 'bg-slate-50 border-slate-100 opacity-80'
                          : isReady || isBye
                            ? 'bg-white border-winter-blue shadow-lg shadow-blue-50'
                            : 'bg-white border-dashed border-slate-200'
                      )}
                      onClick={() => handleMatchClick(match)}
                    >
                      <CardContent className="p-4 space-y-3 relative">
                        {isFinished && (
                          <div className="absolute -top-3 -right-3 w-8 h-8 bg-yellow-400 text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white ring-2 ring-yellow-400/20">
                            <Trophy className="w-4 h-4" />
                          </div>
                        )}
                        <div className={cn(
                          "flex items-center justify-between text-xs font-black uppercase tracking-tight",
                          match.winnerId === t1?.id ? 'text-winter-blue' : (isReady || isBye) ? 'text-slate-700' : 'text-slate-300'
                        )}>
                          <span className="truncate max-w-[140px] italic">{t1?.name || (isBye && !match.team1Id ? 'BYE' : 'TBD')}</span>
                          <span className="tabular-nums bg-slate-100 px-2 py-0.5 rounded-lg shadow-inner">{match.score1 ?? '-'}</span>
                        </div>
                        <div className="h-px bg-slate-100" />
                        <div className={cn(
                          "flex items-center justify-between text-xs font-black uppercase tracking-tight",
                          match.winnerId === t2?.id ? 'text-winter-blue' : (isReady || isBye) ? 'text-slate-700' : 'text-slate-300'
                        )}>
                          <span className="truncate max-w-[140px] italic">{t2?.name || (isBye && !match.team2Id ? 'BYE' : 'TBD')}</span>
                          <span className="tabular-nums bg-slate-100 px-2 py-0.5 rounded-lg shadow-inner">{match.score2 ?? '-'}</span>
                        </div>
                      </CardContent>
                    </Card>
                    {rIdx < rounds.length - 1 && (
                      <div className={cn(
                        "absolute top-1/2 -right-8 w-8 h-px -z-10 transition-colors",
                        isFinished ? 'bg-winter-blue' : 'bg-slate-200'
                      )} />
                    )}
                  </motion.div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <Dialog open={!!selectedMatch} onOpenChange={() => setSelectedMatch(null)}>
        <DialogContent className="max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter text-winter-blue text-center">Record Result</DialogTitle>
            <DialogDescription className="text-center font-bold text-slate-500">Enter scores for this bag toss match.</DialogDescription>
          </DialogHeader>
          {selectedMatch && (
            <div className="grid grid-cols-2 gap-8 pt-6">
              {[
                { id: selectedMatch.team1Id, name: teams.find(t => t.id === selectedMatch.team1Id)?.name, score: scores.s1, key: 's1' as const },
                { id: selectedMatch.team2Id, name: teams.find(t => t.id === selectedMatch.team2Id)?.name, score: scores.s2, key: 's2' as const }
              ].map(team => {
                const isWinner = selectedMatch.winnerId === team.id && !!team.id;
                return (
                  <div key={team.id || 'tbd'} className="space-y-4 text-center">
                    <div className="font-black text-xs uppercase tracking-widest text-slate-400 h-8 flex items-center justify-center line-clamp-2 italic">{team.name || 'BYE'}</div>
                    <Input
                      type="number"
                      value={team.score}
                      onChange={e => setScores(s => ({ ...s, [team.key]: parseInt(e.target.value) || 0 }))}
                      className="text-center text-3xl font-black h-20 rounded-2xl border-winter-blue/10 bg-winter-blue/5 text-winter-blue focus:ring-winter-blue"
                    />
                    {team.id && (
                    <Button
                      className={cn(
                        "w-full font-black italic uppercase rounded-xl h-12 transition-all",
                        isWinner
                          ? 'bg-winter-blue text-white shadow-lg'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      )}
                      onClick={() => saveResult(team.id!)}
                    >
                      {isWinner ? "Winner Selected" : "Declare Winner"}
                    </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}