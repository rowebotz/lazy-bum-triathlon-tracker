import React, { useState } from 'react';
import type { Team } from '@shared/types';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Users, Heart, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { AvatarSelector } from './AvatarSelector';
interface TeamManagerProps {
  teams: Team[];
  onUpdate: () => void;
}
export function TeamManager({ teams, onUpdate }: TeamManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', member1: '', member2: '', avatarUrl: '' });
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/api/teams', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      toast.success('Team registered for Kicks for Kids!');
      setFormData({ name: '', member1: '', member2: '', avatarUrl: '' });
      setIsOpen(false);
      onUpdate();
    } catch (err) {
      toast.error('Failed to add team');
    }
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
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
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
            <div className="bg-winter-blue/5 border border-winter-blue/20 rounded-2xl p-4 flex items-center gap-4 my-4">
              <div className="w-12 h-12 bg-white rounded-xl shadow-inner flex items-center justify-center p-2 shrink-0">
                <img src="https://api.dicebear.com/7.x/shapes/svg?seed=kicks" alt="shoe" className="opacity-60" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-black text-winter-blue uppercase italic">Entry Fee: $50 per Team</p>
                <p className="text-[10px] font-bold text-slate-500 leading-tight">
                  100% of proceeds support <span className="text-winter-blue">Kicks for Kids 406</span>. Provide payment to Bryce at reg.
                </p>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5 pt-2">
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
              <Button type="submit" className="w-full bg-[#d4a373] hover:bg-[#c39262] text-winter-blue font-black h-14 rounded-2xl shadow-xl shadow-amber-50 italic uppercase text-lg">
                <Heart className="w-5 h-5 mr-2 fill-winter-blue" /> Register Pair
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teams.map(team => (
          <Card key={team.id} className="group border-winter-blue/10 hover:border-winter-blue/40 hover:shadow-xl hover:shadow-winter-blue/5 transition-all duration-300 rounded-2xl overflow-hidden bg-white">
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
             <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase">Be the first to join for Kicks for Kids 406!</p>
          </div>
        )}
      </div>
    </div>
  );
}