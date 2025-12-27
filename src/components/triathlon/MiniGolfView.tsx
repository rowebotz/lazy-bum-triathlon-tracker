import React from 'react';
import type { Team } from '@shared/types';
import { api } from '@/lib/api-client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
interface MiniGolfViewProps {
  teams: Team[];
  scores: Record<string, number>;
  onUpdate: () => void;
}
export function MiniGolfView({ teams, scores, onUpdate }: MiniGolfViewProps) {
  const updateScore = async (teamId: string, strokes: number) => {
    try {
      await api('/api/golf', {
        method: 'POST',
        body: JSON.stringify({ teamId, strokes })
      });
      onUpdate();
    } catch (err) {
      toast.error('Failed to update score');
    }
  };
  return (
    <Card className="border-none shadow-soft">
      <CardHeader className="bg-slate-50 border-b">
        <CardTitle className="text-xl">Mini Golf Scorecard</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent bg-slate-50/50">
              <TableHead>Team</TableHead>
              <TableHead className="w-[150px] text-right">Total Strokes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {teams.map(team => (
              <TableRow key={team.id} className="group">
                <TableCell>
                  <div className="font-bold">{team.name}</div>
                  <div className="text-xs text-muted-foreground">{team.member1} & {team.member2}</div>
                </TableCell>
                <TableCell className="text-right">
                  <Input
                    type="number"
                    defaultValue={scores[team.id] || 0}
                    onBlur={(e) => updateScore(team.id, parseInt(e.target.value) || 0)}
                    className="w-24 ml-auto text-right font-bold tabular-nums focus:ring-[#1a472a]"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {teams.length === 0 && (
          <div className="p-12 text-center text-muted-foreground">
            Register teams first to record scores.
          </div>
        )}
      </CardContent>
    </Card>
  );
}