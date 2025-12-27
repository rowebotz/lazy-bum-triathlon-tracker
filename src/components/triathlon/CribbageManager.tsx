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
import { History, PlusCircle, Trophy } from 'lucide-react';
interface CribbageManagerProps {
  matches: CribbageMatch[];
  teams: Team[];
  onUpdate: () => void;
}
export function CribbageManager({ matches, teams, onUpdate }: CribbageManagerProps) {
  const [formData, setFormData] = useState({
    team1Id: '',
    team2Id: '',
    score1: 0,
    score2: 0,
    winnerId: ''
  });
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.team1Id || !formData.team2Id || !formData.winnerId) {
      toast.error('Please complete the form');
      return;
    }
    if (formData.team1Id === formData.team2Id) {
      toast.error('Teams must be different');
      return;
    }
    try {
      await api('/api/cribbage/match', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      toast.success('Match recorded!');
      setFormData({ team1Id: '', team2Id: '', score1: 0, score2: 0, winnerId: '' });
      onUpdate();
    } catch (err) {
      toast.error('Failed to record match');
    }
  };
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <Card className="lg:col-span-1 border-none shadow-soft">
        <CardHeader className="bg-slate-50 border-b">
          <CardTitle className="text-lg flex items-center gap-2">
            <PlusCircle className="w-5 h-5" /> Record Game
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Team 1</Label>
                <Select value={formData.team1Id} onValueChange={v => setFormData(f => ({ ...f, team1Id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select Team" /></SelectTrigger>
                  <SelectContent>
                    {teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input 
                  type="number" 
                  placeholder="Points" 
                  value={formData.score1} 
                  onChange={e => setFormData(f => ({ ...f, score1: parseInt(e.target.value) || 0 }))}
                />
              </div>
              <div className="relative py-2 flex items-center justify-center">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t" /></div>
                <span className="relative bg-white px-2 text-xs font-bold text-muted-foreground uppercase">Versus</span>
              </div>
              <div className="space-y-2">
                <Label>Team 2</Label>
                <Select value={formData.team2Id} onValueChange={v => setFormData(f => ({ ...f, team2Id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select Team" /></SelectTrigger>
                  <SelectContent>
                    {teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input 
                  type="number" 
                  placeholder="Points" 
                  value={formData.score2} 
                  onChange={e => setFormData(f => ({ ...f, score2: parseInt(e.target.value) || 0 }))}
                />
              </div>
              <div className="space-y-2 pt-2">
                <Label>Winner</Label>
                <Select value={formData.winnerId} onValueChange={v => setFormData(f => ({ ...f, winnerId: v }))}>
                  <SelectTrigger className="bg-slate-50"><SelectValue placeholder="Who won?" /></SelectTrigger>
                  <SelectContent>
                    {formData.team1Id && <SelectItem value={formData.team1Id}>{teams.find(t => t.id === formData.team1Id)?.name}</SelectItem>}
                    {formData.team2Id && <SelectItem value={formData.team2Id}>{teams.find(t => t.id === formData.team2Id)?.name}</SelectItem>}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" className="w-full bg-[#1a472a] text-white font-bold h-12">Save Match Result</Button>
          </form>
        </CardContent>
      </Card>
      <Card className="lg:col-span-2 border-none shadow-soft">
        <CardHeader className="bg-slate-50 border-b">
          <CardTitle className="text-lg flex items-center gap-2">
            <History className="w-5 h-5" /> Recent Matches
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/50">
                <TableHead>Match</TableHead>
                <TableHead className="text-right">Score</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {matches.map(m => {
                const t1 = teams.find(t => t.id === m.team1Id);
                const t2 = teams.find(t => t.id === m.team2Id);
                return (
                  <TableRow key={m.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className={m.winnerId === m.team1Id ? 'font-bold' : ''}>{t1?.name}</span>
                        <span className="text-muted-foreground text-xs">vs</span>
                        <span className={m.winnerId === m.team2Id ? 'font-bold' : ''}>{t2?.name}</span>
                        {m.winnerId && <Trophy className="w-3 h-3 text-[#d4a373] ml-1" />}
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-medium">
                      {m.score1} - {m.score2}
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {format(m.ts, 'MMM d, p')}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {matches.length === 0 && (
            <div className="p-12 text-center text-muted-foreground italic">
              No cribbage games played yet.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}