import React, { useState } from 'react';
import type { Team } from '@shared/types';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Users, Heart, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { AvatarSelector } from './AvatarSelector';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
interface TeamManagerProps {
  teams: Team[];
  onUpdate: () => void;
}
export function TeamManager({ teams, onUpdate }: TeamManagerProps) {
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [formData, setFormData] = useState({ name: '', member1: '', member2: '', avatarUrl: '' });
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/api/teams', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      toast.success('Team registered!');
      setFormData({ name: '', member1: '', member2: '', avatarUrl: '' });
      setIsRegisterOpen(false);
      onUpdate();
    } catch (err) {
      toast.error('Failed to add team');
    }
  };
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeam) return;
    try {
      await api(`/api/teams/${editingTeam.id}`, {
        method: 'PATCH',
        body: JSON.stringify(formData)
      });
      toast.success('Team updated');
      setFormData({ name: '', member1: '', member2: '', avatarUrl: '' });
      setEditingTeam(null);
      onUpdate();
    } catch (err) {
      toast.error('Failed to update team');
    }
  };
  const startEditing = (team: Team) => {
    setEditingTeam(team);
    setFormData({
      name: team.name,
      member1: team.member1,
      member2: team.member2,
      avatarUrl: team.avatarUrl || ''
    });
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black italic uppercase tracking-tighter text-slate-800 flex items-center gap-2">
            <Users className="w-6 h-6 text-winter-blue" /> Registered Pairs ({teams.length})
          </h2>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Ready for the Gauntlet</p>
        </div>
        <Dialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen}>
          <DialogTrigger asChild>
            <Button className="bg-winter-blue hover:bg-blue-700 text-white font-black rounded-xl h-11 px-5 shadow-lg italic uppercase text-xs">
              <Plus className="w-4 h-4 mr-2" /> Register Pair
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm rounded-2xl p-6">
            <DialogHeader className="pb-2">
              <DialogTitle className="text-xl font-black italic uppercase tracking-tighter text-winter-blue">Join The Event</DialogTitle>
              <DialogDescription className="text-xs font-bold text-slate-500">Fast-track your registration.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div className="space-y-1">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Team Name</Label>
                <Input
                  value={formData.name}
                  onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g., Billings Burn"
                  required
                  className="rounded-lg h-10 font-medium text-sm border-winter-blue/10 focus-visible:ring-winter-blue"
                />
              </div>
              <AvatarSelector
                selectedUrl={formData.avatarUrl}
                onSelect={(url) => setFormData(f => ({ ...f, avatarUrl: url }))}
              />
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Player 1</Label>
                  <Input
                    value={formData.member1}
                    onChange={e => setFormData(f => ({ ...f, member1: e.target.value }))}
                    placeholder="Name"
                    required
                    className="rounded-lg h-10 font-medium text-sm border-winter-blue/10"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Player 2</Label>
                  <Input
                    value={formData.member2}
                    onChange={e => setFormData(f => ({ ...f, member2: e.target.value }))}
                    placeholder="Name"
                    className="rounded-lg h-10 font-medium text-sm border-winter-blue/10"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full bg-[#d4a373] hover:bg-[#c39262] text-winter-blue font-black h-12 rounded-xl shadow-md italic uppercase text-sm mt-2">
                <Heart className="w-4 h-4 mr-2 fill-winter-blue" /> Confirm Pair
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teams.map(team => (
          <Card key={team.id} className="group border-winter-blue/10 hover:border-winter-blue/40 hover:shadow-xl transition-all duration-300 rounded-2xl overflow-hidden bg-white relative">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-winter-blue/10 text-winter-blue"
              onClick={() => startEditing(team)}
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <CardHeader className="flex flex-row items-center gap-4 pb-4">
              <div className="w-14 h-14 rounded-xl bg-slate-50 overflow-hidden border border-slate-100 shadow-inner group-hover:scale-110 transition-transform">
                <img src={team.avatarUrl} alt={team.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <CardTitle className="text-lg font-black italic uppercase tracking-tighter text-slate-800 truncate">{team.name}</CardTitle>
                <div className="flex items-center gap-1.5 mt-0.5">
                   <div className="w-1.5 h-1.5 rounded-full bg-winter-blue/30" />
                   <p className="text-[10px] text-slate-500 uppercase font-bold truncate">
                    {team.member1} & {team.member2 || 'TBD'}
                  </p>
                </div>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
      <Dialog open={!!editingTeam} onOpenChange={(open) => !open && setEditingTeam(null)}>
        <DialogContent className="max-w-sm rounded-2xl p-6">
          <DialogHeader className="pb-2">
            <DialogTitle className="text-xl font-black italic uppercase tracking-tighter text-winter-blue">Edit Profile</DialogTitle>
            <DialogDescription className="text-xs font-bold text-slate-500">Update branding or members.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-3">
            <div className="space-y-1">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Team Name</Label>
              <Input
                value={formData.name}
                onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                required
                className="rounded-lg h-10 font-medium text-sm border-winter-blue/10 focus-visible:ring-winter-blue"
              />
            </div>
            <AvatarSelector
              selectedUrl={formData.avatarUrl}
              onSelect={(url) => setFormData(f => ({ ...f, avatarUrl: url }))}
            />
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Player 1</Label>
                <Input
                  value={formData.member1}
                  onChange={e => setFormData(f => ({ ...f, member1: e.target.value }))}
                  required
                  className="rounded-lg h-10 font-medium text-sm border-winter-blue/10"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Player 2</Label>
                <Input
                  value={formData.member2}
                  onChange={e => setFormData(f => ({ ...f, member2: e.target.value }))}
                  className="rounded-lg h-10 font-medium text-sm border-winter-blue/10"
                />
              </div>
            </div>
            <Button type="submit" className="w-full bg-winter-blue hover:bg-blue-700 text-white font-black h-12 rounded-xl shadow-md italic uppercase text-sm mt-2">
              Save Changes
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}