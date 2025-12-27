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
            <span className="flex items-center gap-2"><PlusCircle className="w-5 h-5 text-winter-blue" /> Record Match</span>
            <Button variant="ghost" size="sm" onClick={switchTeams} className="hover:bg-winter-blue/10 text-winter-blue font-bold gap-2">
              <ArrowLeftRight className="w-4 h-4" /> Swap
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              {[1, 2].map(num => (
                <div key={num} className={`p-4 rounded-2xl border transition-all ${formData.winnerId === (num === 1 ? formData.team1Id : formData.team2Id) && formData.winnerId ? 'bg-blue-50/50 border-winter-blue/20 ring-1 ring-winter-blue/10' : 'bg-white border-slate-100'}`}>
                  <Label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">Team Slot {num}</Label>
                  <Select 
                    value={num === 1 ? formData.team1Id : formData.team2Id} 
                    onValueChange={v => setFormData(f => ({ ...f, [num === 1 ? 'team1Id' : 'team2Id']: v }))}
                  >
                    <SelectTrigger className="mb-3 h-11 rounded-xl font-bold">
                      <SelectValue placeholder="Select Team" />
                    </SelectTrigger>
                    <SelectContent>
                      {teams.map(t => <SelectItem key={t.id} value={t.id} disabled={t.id === (num === 1 ? formData.team2Id : formData.team1Id)}>{t.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-3">
                    <Label className="text-xs font-bold text-slate-500 shrink-0">Score:</Label>
                    <Input
                      type="number"
                      min="0"
                      max="121"
                      placeholder="Points"
                      value={num === 1 ? formData.score1 : formData.score2}
                      onChange={e => setFormData(f => ({ ...f, [num === 1 ? 'score1' : 'score2']: parseInt(e.target.value) || 0 }))}
                      className="font-bold h-10 rounded-lg text-right"
                    />
                  </div>
                </div>
              ))}
              <div className="space-y-2 pt-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Winning Side</Label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: formData.team1Id, fallback: 'Team 1' },
                    { id: formData.team2Id, fallback: 'Team 2' }
                  ].map((item, i) => {
                    const teamName = teams.find(t => t.id === item.id)?.name || item.fallback;
                    const isSelected = formData.winnerId === item.id && item.id;
                    return (
                      <Button
                        key={i}
                        type="button"
                        variant={isSelected ? 'default' : 'outline'}
                        className={`h-12 font-bold rounded-xl transition-all ${isSelected ? 'bg-winter-blue shadow-lg shadow-blue-100' : ''}`}
                        onClick={() => setFormData(f => ({ ...f, winnerId: item.id }))}
                        disabled={!item.id}
                      >
                        {item.id ? teamName : 'Select Team...'}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>
            <Button type="submit" className="w-full bg-winter-blue hover:bg-blue-700 text-white font-black h-14 rounded-2xl shadow-xl shadow-blue-100 italic uppercase text-lg">
              Confirm Result
            </Button>
          </form>
        </CardContent>
      </Card>
      <Card className="lg:col-span-2 border-none shadow-soft overflow-hidden">
        <CardHeader className="bg-slate-50 border-b">
          <CardTitle className="text-lg flex items-center gap-2">
            <History className="w-5 h-5 text-winter-blue" /> Recent Games
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/50">
                <TableHead className="font-bold">Matchup</TableHead>
                <TableHead className="text-right font-bold">Result</TableHead>
                <TableHead className="text-right font-bold">Logged</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence initial={false}>
                {matches.map((m) => {
                  const t1 = teams.find(t => t.id === m.team1Id);
                  const t2 = teams.find(t => t.id === m.team2Id);
                  return (
                    <TableRow key={m.id} className="group border-b hover:bg-slate-50/30 transition-colors">
                      <TableCell className="py-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={m.winnerId === m.team1Id ? 'font-bold text-winter-blue' : 'text-slate-600'}>{t1?.name}</span>
                          <span className="text-[9px] font-black bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded uppercase">VS</span>
                          <span className={m.winnerId === m.team2Id ? 'font-bold text-winter-blue' : 'text-slate-600'}>{t2?.name}</span>
                          {m.winnerId && <Trophy className="w-3 h-3 text-yellow-500 ml-1" />}
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-black text-winter-blue">
                        {m.score1} - {m.score2}
                      </TableCell>
                      <TableCell className="text-right text-[10px] text-muted-foreground uppercase font-bold">
                        {format(m.ts, 'h:mm a')}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </AnimatePresence>
            </TableBody>
          </Table>
          {matches.length === 0 && (
            <div className="p-20 text-center text-muted-foreground flex flex-col items-center gap-2">
               <Calculator className="w-10 h-10 opacity-10" />
               <p className="font-bold italic uppercase text-xs tracking-widest">No games recorded yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}