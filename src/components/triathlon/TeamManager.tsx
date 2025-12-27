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
      toast.success('Team registered for Kicks for Kids!');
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
      toast.success('Team updated successfully');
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
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Ready for the 8th Annual Gauntlet</p>
        </div>
        <Dialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen}>
          <DialogTrigger asChild>
            <Button className="bg-winter-blue hover:bg-blue-700 text-white font-black rounded-xl h-12 px-6 shadow-lg shadow-blue-100 italic uppercase">
              <Plus className="w-5 h-5 mr-2" /> New Team Registration
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter text-winter-blue">Join the Triathlon</DialogTitle>
              <DialogDescription className="font-bold text-slate-500">
                Register your pair for the fundraiser.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleRegisterSubmit} className="space-y-5 pt-2">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Team Name</Label>
                <Input
                  value={formData.name}
                  onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g., Billings Freezer Burn"
                  required
                  className="rounded-xl h-12 font-bold border-winter-blue/10 focus-visible:ring-winter-blue"
                />
              </div>
              <AvatarSelector
                selectedUrl={formData.avatarUrl}
                onSelect={(url) => setFormData(f => ({ ...f, avatarUrl: url }))}
              />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Player 1</Label>
                  <Input
                    value={formData.member1}
                    onChange={e => setFormData(f => ({ ...f, member1: e.target.value }))}
                    placeholder="Full Name"
                    required
                    className="rounded-xl h-12 font-bold border-winter-blue/10 focus-visible:ring-winter-blue"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Player 2</Label>
                  <Input
                    value={formData.member2}
                    onChange={e => setFormData(f => ({ ...f, member2: e.target.value }))}
                    placeholder="Full Name"
                    className="rounded-xl h-12 font-bold border-winter-blue/10 focus-visible:ring-winter-blue"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full bg-[#d4a373] hover:bg-[#c39262] text-winter-blue font-black h-14 rounded-2xl shadow-xl italic uppercase text-lg">
                <Heart className="w-5 h-5 mr-2 fill-winter-blue" /> Register Pair
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teams.map(team => (
          <Card key={team.id} className="group border-winter-blue/10 hover:border-winter-blue/40 hover:shadow-xl hover:shadow-winter-blue/5 transition-all duration-300 rounded-2xl overflow-hidden bg-white relative">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-winter-blue/10 text-winter-blue"
              onClick={() => startEditing(team)}
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <CardHeader className="flex flex-row items-center gap-4 pb-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 overflow-hidden border border-slate-100 shadow-inner group-hover:scale-110 transition-transform">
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
        {teams.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 bg-winter-blue/5 rounded-3xl border border-dashed border-winter-blue/20">
             <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4">
                <Users className="w-8 h-8 text-winter-blue/20" />
             </div>
             <p className="text-slate-500 font-black italic uppercase tracking-widest text-sm">No teams registered yet.</p>
          </div>
        )}
      </div>
      <Dialog open={!!editingTeam} onOpenChange={(open) => !open && setEditingTeam(null)}>
        <DialogContent className="max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter text-winter-blue">Edit Team Profile</DialogTitle>
            <DialogDescription className="font-bold text-slate-500">Modify branding or membership details.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-5 pt-2">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Team Name</Label>
              <Input
                value={formData.name}
                onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                required
                className="rounded-xl h-12 font-bold border-winter-blue/10 focus-visible:ring-winter-blue"
              />
            </div>
            <AvatarSelector
              selectedUrl={formData.avatarUrl}
              onSelect={(url) => setFormData(f => ({ ...f, avatarUrl: url }))}
            />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Player 1</Label>
                <Input
                  value={formData.member1}
                  onChange={e => setFormData(f => ({ ...f, member1: e.target.value }))}
                  required
                  className="rounded-xl h-12 font-bold border-winter-blue/10 focus-visible:ring-winter-blue"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Player 2</Label>
                <Input
                  value={formData.member2}
                  onChange={e => setFormData(f => ({ ...f, member2: e.target.value }))}
                  className="rounded-xl h-12 font-bold border-winter-blue/10 focus-visible:ring-winter-blue"
                />
              </div>
            </div>
            <Button type="submit" className="w-full bg-winter-blue hover:bg-blue-700 text-white font-black h-14 rounded-2xl shadow-xl italic uppercase text-lg">
              Save Changes
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}