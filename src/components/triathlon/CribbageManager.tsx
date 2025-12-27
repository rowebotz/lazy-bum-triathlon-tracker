import React, { useState } from 'react';
import type { CribbageMatch, Team } from '@shared/types';
import { api } from '@/lib/api-client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { History, PlusCircle, Trophy, ArrowLeftRight, Calculator } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
interface CribbageManagerProps {
  matches: CribbageMatch[];
  teams: Team[];
  onUpdate: () => void;
}
export function CribbageManager({ matches, teams, onUpdate }: CribbageManagerProps) {
  const [formData, setFormData] = useState({ team1Id: '', team2Id: '', score1: 0, score2: 0, winnerId: '' });
  const switchTeams = () => {
    setFormData(f => ({
      ...f,
      team1Id: f.team2Id,
      team2Id: f.team1Id,
      score1: f.score2,
      score2: f.score1,
      winnerId: f.winnerId === f.team1Id ? f.team2Id : f.winnerId === f.team2Id ? f.team1Id : ''
    }));
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.team1Id || !formData.team2Id || !formData.winnerId) {
      toast.error('Please complete all fields');
      return;
    }
    if (formData.team1Id === formData.team2Id) {
      toast.error('A team cannot play against itself');
      return;
    }
    try {
      await api('/api/cribbage/match', { method: 'POST', body: JSON.stringify(formData) });
      toast.success('Game recorded successfully');
      setFormData({ team1Id: '', team2Id: '', score1: 0, score2: 0, winnerId: '' });
      onUpdate();
    } catch (err) {
      toast.error('Failed to save game');
    }
  };
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <Card className="lg:col-span-1 border-none shadow-soft">
        <CardHeader className="bg-slate-50 border-b">
          <CardTitle className="text-lg flex items-center justify-between">
            <span className="flex items-center gap-2"><PlusCircle className="w-5 h-5" /> Score Game</span>
            <Button variant="ghost" size="icon" onClick={switchTeams} className="hover:bg-slate-200">
              <ArrowLeftRight className="w-4 h-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              {[1, 2].map(num => (
                <div key={num} className={`p-3 rounded-lg border transition-colors ${formData.winnerId === (num === 1 ? formData.team1Id : formData.team2Id) && formData.winnerId ? 'bg-green-50/50 border-green-200' : 'bg-white'}`}>
                  <Label className="mb-2 block text-xs font-bold uppercase">Team {num}</Label>
                  <Select value={num === 1 ? formData.team1Id : formData.team2Id} onValueChange={v => setFormData(f => ({ ...f, [num === 1 ? 'team1Id' : 'team2Id']: v }))}>
                    <SelectTrigger className="mb-2"><SelectValue placeholder="Select Team" /></SelectTrigger>
                    <SelectContent>
                      {teams.map(t => <SelectItem key={t.id} value={t.id} disabled={t.id === (num === 1 ? formData.team2Id : formData.team1Id)}>{t.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    placeholder="Points (0-121)"
                    value={num === 1 ? formData.score1 : formData.score2}
                    onChange={e => setFormData(f => ({ ...f, [num === 1 ? 'score1' : 'score2']: parseInt(e.target.value) || 0 }))}
                    className="font-bold tabular-nums"
                  />
                </div>
              ))}
              <div className="space-y-2 pt-2">
                <Label className="text-xs font-bold uppercase">Select Winner</Label>
                <div className="grid grid-cols-2 gap-2">
                  {[formData.team1Id, formData.team2Id].map((tid, i) => (
                    <Button
                      key={tid || i}
                      type="button"
                      variant={formData.winnerId === tid && tid ? 'default' : 'outline'}
                      className={formData.winnerId === tid && tid ? 'bg-[#1a472a]' : ''}
                      onClick={() => setFormData(f => ({ ...f, winnerId: tid }))}
                      disabled={!tid}
                    >
                      {teams.find(t => t.id === tid)?.name || `Team ${i+1}`}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            <Button type="submit" className="w-full bg-[#1a472a] text-white font-bold h-12 shadow-lg">Confirm Score</Button>
          </form>
        </CardContent>
      </Card>
      <Card className="lg:col-span-2 border-none shadow-soft overflow-hidden">
        <CardHeader className="bg-slate-50 border-b">
          <CardTitle className="text-lg flex items-center gap-2">
            <History className="w-5 h-5" /> Match History
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/50">
                <TableHead>Teams</TableHead>
                <TableHead className="text-right">Score</TableHead>
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence initial={false}>
                {matches.map((m, idx) => {
                  const t1 = teams.find(t => t.id === m.team1Id);
                  const t2 = teams.find(t => t.id === m.team2Id);
                  return (
                    <motion.tr
                      key={m.id}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0 }}
                      className="group border-b"
                    >
                      <TableCell className="py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={m.winnerId === m.team1Id ? 'font-bold text-[#1a472a]' : 'text-slate-600'}>{t1?.name}</span>
                          <span className="text-muted-foreground text-[10px] uppercase font-bold px-1.5 py-0.5 bg-slate-100 rounded">vs</span>
                          <span className={m.winnerId === m.team2Id ? 'font-bold text-[#1a472a]' : 'text-slate-600'}>{t2?.name}</span>
                          {m.winnerId && <Trophy className="w-3 h-3 text-yellow-500 ml-1" />}
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-bold text-[#1a472a]">
                        {m.score1} - {m.score2}
                      </TableCell>
                      <TableCell className="text-right text-[10px] text-muted-foreground uppercase font-bold">
                        {format(m.ts, 'h:mm a')}
                      </TableCell>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </TableBody>
          </Table>
          {matches.length === 0 && (
            <div className="p-20 text-center text-muted-foreground italic flex flex-col items-center gap-2">
               <Calculator className="w-10 h-10 opacity-10" />
               <p>The cribbage boards are waiting...</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}