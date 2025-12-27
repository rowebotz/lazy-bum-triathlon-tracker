import React, { useState, useMemo } from 'react';
import type { CornholeMatch, Team } from '@shared/types';
import { api } from '@/lib/api-client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Trophy, Swords, Zap } from 'lucide-react';
interface CornholeBracketProps {
  matches: CornholeMatch[];
  teams: Team[];
  onUpdate: () => void;
}
export function CornholeBracket({ matches, teams, onUpdate }: CornholeBracketProps) {
  const [selectedMatch, setSelectedMatch] = useState<CornholeMatch | null>(null);
  const [scores, setScores] = useState({ s1: 0, s2: 0 });
  const rounds = useMemo(() => {
    const rMap: Record<number, CornholeMatch[]> = {};
    matches.forEach(m => {
      if (!rMap[m.round]) rMap[m.round] = [];
      rMap[m.round].push(m);
    });
    return Object.keys(rMap).sort((a, b) => Number(a) - Number(b)).map(k => rMap[Number(k)]);
  }, [matches]);
  const generateBracket = async () => {
    try {
      await api('/api/cornhole/generate', { method: 'POST' });
      onUpdate();
      toast.success('Bracket generated!');
    } catch (err) {
      toast.error('Failed to generate bracket');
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
      <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-xl bg-slate-50/50">
        <Swords className="w-12 h-12 text-muted-foreground mb-4 opacity-20" />
        <h3 className="text-lg font-bold">No Bracket Active</h3>
        <p className="text-muted-foreground mb-6">Teams are registered, ready to throw some bags?</p>
        <Button onClick={generateBracket} className="bg-[#1a472a] text-white font-bold h-12 px-8">
          Generate Tournament Bracket
        </Button>
      </div>
    );
  }
  return (
    <div className="overflow-x-auto pb-8">
      <div className="flex gap-12 min-w-max px-4">
        {rounds.map((roundMatches, rIdx) => (
          <div key={rIdx} className="flex flex-col justify-around gap-8 w-64">
            <h4 className="text-center font-bold text-xs uppercase tracking-widest text-muted-foreground mb-4">
              {rIdx === rounds.length - 1 ? 'Championship' : `Round ${rIdx + 1}`}
            </h4>
            {roundMatches.sort((a, b) => a.matchIndex - b.matchIndex).map(match => {
              const t1 = teams.find(t => t.id === match.team1Id);
              const t2 = teams.find(t => t.id === match.team2Id);
              const isFinished = !!match.winnerId;
              return (
                <div key={match.id} className="relative">
                  <Card 
                    className={`cursor-pointer transition-all hover:ring-2 hover:ring-[#d4a373] ${isFinished ? 'bg-slate-50 opacity-80' : 'bg-white shadow-soft'}`}
                    onClick={() => handleMatchClick(match)}
                  >
                    <CardContent className="p-3 space-y-2">
                      <div className={`flex items-center justify-between text-sm ${match.winnerId === t1?.id ? 'font-bold text-[#1a472a]' : ''}`}>
                        <span className="truncate max-w-[120px]">{t1?.name || (rIdx === 0 ? 'BYE' : 'TBD')}</span>
                        <span className="tabular-nums font-mono">{match.score1 ?? '-'}</span>
                      </div>
                      <div className="h-px bg-slate-100" />
                      <div className={`flex items-center justify-between text-sm ${match.winnerId === t2?.id ? 'font-bold text-[#1a472a]' : ''}`}>
                        <span className="truncate max-w-[120px]">{t2?.name || (rIdx === 0 ? 'BYE' : 'TBD')}</span>
                        <span className="tabular-nums font-mono">{match.score2 ?? '-'}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <Dialog open={!!selectedMatch} onOpenChange={() => setSelectedMatch(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enter Match Results</DialogTitle>
          </DialogHeader>
          {selectedMatch && (
            <div className="space-y-6 pt-4">
              <div className="grid grid-cols-2 gap-8 text-center">
                <div className="space-y-4">
                  <div className="font-bold text-sm h-10 flex items-center justify-center">
                    {teams.find(t => t.id === selectedMatch.team1Id)?.name}
                  </div>
                  <Input 
                    type="number" 
                    value={scores.s1} 
                    onChange={e => setScores(s => ({ ...s, s1: parseInt(e.target.value) || 0 }))}
                    className="text-center text-xl font-bold h-16"
                  />
                  <Button 
                    variant="outline" 
                    className="w-full font-bold hover:bg-[#1a472a] hover:text-white"
                    onClick={() => saveResult(selectedMatch.team1Id!)}
                  >
                    Set Winner
                  </Button>
                </div>
                <div className="space-y-4">
                  <div className="font-bold text-sm h-10 flex items-center justify-center">
                    {teams.find(t => t.id === selectedMatch.team2Id)?.name}
                  </div>
                  <Input 
                    type="number" 
                    value={scores.s2} 
                    onChange={e => setScores(s => ({ ...s, s2: parseInt(e.target.value) || 0 }))}
                    className="text-center text-xl font-bold h-16"
                  />
                  <Button 
                    variant="outline" 
                    className="w-full font-bold hover:bg-[#1a472a] hover:text-white"
                    onClick={() => saveResult(selectedMatch.team2Id!)}
                  >
                    Set Winner
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}