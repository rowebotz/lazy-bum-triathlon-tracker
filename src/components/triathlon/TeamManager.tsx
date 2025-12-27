import React, { useState } from 'react';
import type { Team } from '@shared/types';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Users } from 'lucide-react';
import { toast } from 'sonner';
interface TeamManagerProps {
  teams: Team[];
  onUpdate: () => void;
}
export function TeamManager({ teams, onUpdate }: TeamManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', member1: '', member2: '' });
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/api/teams', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      toast.success('Team registered!');
      setFormData({ name: '', member1: '', member2: '' });
      setIsOpen(false);
      onUpdate();
    } catch (err) {
      toast.error('Failed to add team');
    }
  };
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Users className="w-5 h-5" /> Registered Teams ({teams.length})
        </h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#1a472a] hover:bg-[#13351f] text-white">
              <Plus className="w-4 h-4 mr-2" /> Register Team
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Register New Team</DialogTitle>
              <DialogDescription>Provide team name and player names to register a new team for the tournament.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Team Name</Label>
                <Input 
                  value={formData.name} 
                  onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} 
                  placeholder="e.g., The Lazy Putters"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Player 1</Label>
                  <Input 
                    value={formData.member1} 
                    onChange={e => setFormData(f => ({ ...f, member1: e.target.value }))} 
                    placeholder="Name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Player 2</Label>
                  <Input 
                    value={formData.member2} 
                    onChange={e => setFormData(f => ({ ...f, member2: e.target.value }))} 
                    placeholder="Name"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full bg-[#d4a373] text-[#1a472a] font-bold">Register Pair</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {teams.map(team => (
          <Card key={team.id} className="group hover:border-[#1a472a] transition-all">
            <CardHeader className="flex flex-row items-center gap-4 pb-2">
              <div className="w-12 h-12 rounded-full bg-slate-100 overflow-hidden border">
                <img src={team.avatarUrl} alt={team.name} className="w-full h-full object-cover" />
              </div>
              <div>
                <CardTitle className="text-lg">{team.name}</CardTitle>
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-tight">
                  {team.member1} {team.member2 && `& ${team.member2}`}
                </p>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}