import React, { useState, useEffect } from 'react';
import type { Team } from '@shared/types';
import { api } from '@/lib/api-client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Check, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
interface MiniGolfViewProps {
  teams: Team[];
  scores: Record<string, number>;
  onUpdate: () => void;
}
export function MiniGolfView({ teams, scores, onUpdate }: MiniGolfViewProps) {
  const [savingId, setSavingId] = useState<string | null>(null);
  // Local state for inputs to prevent jumpy UI during sync
  const [localScores, setLocalScores] = useState<Record<string, number>>({});
  const [activeInput, setActiveInput] = useState<string | null>(null);
  // Sync local state with props scores only when not focused
  useEffect(() => {
    const updated = { ...localScores };
    Object.keys(scores).forEach(tid => {
      if (tid !== activeInput) {
        updated[tid] = scores[tid];
      }
    });
    setLocalScores(updated);
  }, [scores, activeInput]);
  const updateScore = async (teamId: string, value: string) => {
    setActiveInput(null);
    const strokes = parseInt(value);
    if (isNaN(strokes) || strokes < 0 || strokes > 200) {
      toast.error('Please enter a valid stroke count (0-200)');
      // Revert local score on error
      setLocalScores(prev => ({ ...prev, [teamId]: scores[teamId] || 0 }));
      return;
    }
    // Optimization: Don't update if it's the same score
    if (scores[teamId] === strokes) return;
    try {
      await api('/api/golf', {
        method: 'POST',
        body: JSON.stringify({ teamId, strokes })
      });
      setSavingId(teamId);
      setTimeout(() => setSavingId(null), 1500);
      onUpdate();
    } catch (err) {
      toast.error('Failed to update score');
      setLocalScores(prev => ({ ...prev, [teamId]: scores[teamId] || 0 }));
    }
  };
  const handleInputChange = (teamId: string, value: string) => {
    setLocalScores(prev => ({ ...prev, [teamId]: parseInt(value) || 0 }));
  };
  return (
    <Card className="border-none shadow-soft overflow-hidden">
      <CardHeader className="bg-slate-50 border-b">
        <CardTitle className="text-xl">Mini Golf Scorecard</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-[600px] overflow-y-auto relative">
          <Table>
            <TableHeader className="sticky top-0 bg-white z-10 shadow-sm">
              <TableRow className="hover:bg-transparent bg-slate-50/50">
                <TableHead className="font-bold">Team</TableHead>
                <TableHead className="w-[180px] text-right font-bold">Total Strokes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {teams.map(team => (
                <TableRow key={team.id} className="group hover:bg-slate-50/30 transition-colors">
                  <TableCell>
                    <div className="font-bold text-[#1a472a]">{team.name}</div>
                    <div className="text-xs text-muted-foreground font-medium uppercase tracking-tight">{team.member1} & {team.member2}</div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <AnimatePresence>
                        {savingId === team.id && (
                          <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-green-600">
                            <Check className="w-4 h-4" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <Input
                        type="number"
                        min="0"
                        max="200"
                        value={localScores[team.id] ?? (scores[team.id] || 0)}
                        onFocus={() => setActiveInput(team.id)}
                        onChange={(e) => handleInputChange(team.id, e.target.value)}
                        onBlur={(e) => updateScore(team.id, e.target.value)}
                        className={`w-24 text-right font-bold tabular-nums transition-all ${
                          savingId === team.id 
                            ? 'border-green-500 ring-1 ring-green-100' 
                            : 'focus:ring-winter-blue focus:border-winter-blue'
                        }`}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {teams.length === 0 && (
          <div className="p-16 text-center text-muted-foreground flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
              <Target className="w-6 h-6 opacity-20" />
            </div>
            <p className="font-medium">Register teams first to record scores.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}