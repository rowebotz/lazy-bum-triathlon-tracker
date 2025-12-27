import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, Snowflake, Calendar, MapPin, Phone, Mail, ArrowRight, ExternalLink, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AvatarSelector } from '@/components/triathlon/AvatarSelector';
import { api } from '@/lib/api-client';
import type { TournamentState } from '@shared/types';
import { motion, AnimatePresence } from 'framer-motion';
import { calculateRankings } from '@shared/scoring';
import { cn } from '@/lib/utils';
export function HomePage() {
  const navigate = useNavigate();
  const [state, setState] = useState<TournamentState | null>(null);
  const [regOpen, setRegOpen] = useState(false);
  const [regSuccess, setRegSuccess] = useState(false);
  const [formData, setFormData] = useState({ name: '', member1: '', member2: '', avatarUrl: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
    api<TournamentState>('/api/tournament')
      .then(setState)
      .catch(console.error);
  }, []);
  const handlePublicRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api('/api/teams', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      setRegSuccess(true);
      api<TournamentState>('/api/tournament').then(setState);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };
  const resetForm = () => {
    setRegSuccess(false);
    setFormData({ name: '', member1: '', member2: '', avatarUrl: '' });
  };
  const PublicRegForm = (
    <AnimatePresence mode="wait">
      {!regSuccess ? (
        <motion.form
          key="form"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onSubmit={handlePublicRegister} className="space-y-3 pt-2"
        >
          <div className="bg-winter-blue/5 border border-winter-blue/10 rounded-xl p-3 flex items-center gap-3">
            <Trophy className="text-winter-blue w-5 h-5 shrink-0" />
            <p className="text-[9px] font-bold text-slate-500 leading-tight">
              Entry: <span className="text-winter-blue font-black">$50 per team</span>. Supports Kicks for Kids 406.
            </p>
          </div>
          <div className="space-y-1">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Team Name</Label>
            <Input
              value={formData.name}
              onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g., Snow Drifters"
              required
              className="rounded-lg h-10 text-sm font-medium"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Player 1</Label>
              <Input
                value={formData.member1}
                onChange={e => setFormData(f => ({ ...f, member1: e.target.value }))}
                placeholder="Name"
                required
                className="rounded-lg h-10 text-sm font-medium"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Player 2</Label>
              <Input
                value={formData.member2}
                onChange={e => setFormData(f => ({ ...f, member2: e.target.value }))}
                placeholder="Name"
                className="rounded-lg h-10 text-sm font-medium"
              />
            </div>
          </div>
          <AvatarSelector
            selectedUrl={formData.avatarUrl}
            onSelect={(url) => setFormData(f => ({ ...f, avatarUrl: url }))}
          />
          <Button disabled={isSubmitting} type="submit" className="w-full bg-[#d4a373] hover:bg-[#c39262] text-winter-blue font-black h-12 rounded-xl shadow-md italic uppercase text-sm mt-2">
            {isSubmitting ? "Joining..." : "Join the Gauntlet"}
          </Button>
        </motion.form>
      ) : (
        <motion.div
          key="success"
          initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="text-center py-8 space-y-4"
        >
          <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto">
            <Trophy className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-black italic uppercase tracking-tighter text-winter-blue">You're In!</h3>
            <p className="text-xs font-bold text-slate-500">Pair registered for the 8th Annual.</p>
          </div>
          <div className="flex flex-col gap-2">
            <Button onClick={() => navigate('/app')} className="w-full bg-winter-blue hover:bg-blue-700 text-white font-black h-11 rounded-xl shadow-md italic uppercase text-xs">
              View Standings
            </Button>
            <Button variant="outline" onClick={resetForm} className="w-full border-slate-200 text-slate-500 font-bold h-10 rounded-xl text-xs">
              <RefreshCcw className="w-3 h-3 mr-2" /> One More?
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
  const topThree = useMemo(() => calculateRankings(state).slice(0, 3), [state]);
  // Stabilize snowflake properties to prevent flickering on re-renders
  const snowflakeData = useMemo(() => Array.from({ length: 15 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    duration: 8 + Math.random() * 12,
    delay: Math.random() * 10,
    size: 16 + Math.random() * 16,
    drift: Math.random() * 10 - 5
  })), []);
  return (
    <div className="min-h-screen bg-winter-blue/5 overflow-x-hidden relative">
      <div className="fixed inset-0 pointer-events-none z-0">
        {snowflakeData.map((sf) => (
          <motion.div
            key={sf.id}
            initial={{ top: -20, left: sf.left }}
            animate={{ 
              top: '110vh', 
              left: `calc(${sf.left} + ${sf.drift}%)`, 
              rotate: 360 
            }}
            transition={{ 
              duration: sf.duration, 
              repeat: Infinity, 
              ease: "linear", 
              delay: sf.delay 
            }}
            className="absolute text-winter-blue/20"
          >
            <Snowflake size={sf.size} />
          </motion.div>
        ))}
      </div>
      <div className="bg-gradient-to-b from-winter-blue to-blue-600 text-white py-20 md:py-32 px-4 relative overflow-hidden">
        <div className="max-w-7xl mx-auto text-center space-y-8 relative z-10">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="inline-block bg-white/20 backdrop-blur-md px-6 py-2 rounded-full border border-white/20 text-white font-bold mb-4">
            Knights of Columbus Council #1259 Presents
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-5xl md:text-8xl font-display font-black tracking-tighter leading-none">
            8TH ANNUAL <br />
            <span className="text-ice-white drop-shadow-lg">LAZY BUM</span> <br />
            <span className="text-[#d4a373]">TRIATHLON</span>
          </motion.h1>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="pt-8 flex flex-col items-center gap-4">
            <div className="flex flex-col md:flex-row gap-4">
              <Button size="lg" onClick={() => navigate('/app')} className="bg-winter-blue hover:bg-blue-700 text-white font-black px-12 h-16 rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 text-xl">
                VIEW HUB <ArrowRight className="ml-2 w-6 h-6" />
              </Button>
              <Dialog open={regOpen} onOpenChange={(o) => { setRegOpen(o); if(!o) resetForm(); }}>
                <DialogTrigger asChild>
                  <Button size="lg" className="bg-[#d4a373] hover:bg-[#c39262] text-winter-blue font-black px-12 h-16 rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 text-xl">
                    JOIN THE LIST
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-sm rounded-2xl p-6">
                  <DialogHeader className="pb-2">
                    <DialogTitle className="text-xl font-black italic uppercase tracking-tighter text-winter-blue text-center">Fast Registration</DialogTitle>
                    <DialogDescription className="text-center text-xs font-bold text-slate-500">Secure your spot in the bracket.</DialogDescription>
                  </DialogHeader>
                  {PublicRegForm}
                </DialogContent>
              </Dialog>
            </div>
            <a href="https://kicksforkids406.com/" target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 bg-white/10 hover:bg-white/20 p-4 rounded-2xl border border-white/10 transition-all">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center p-2 shadow-inner">
                 <img src="https://api.dicebear.com/7.x/shapes/svg?seed=kicks&backgroundColor=ffffff" alt="Kicks for Kids" className="w-full h-full opacity-80" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-white/60 uppercase">Supporting</div>
                <div className="text-lg font-black text-white flex items-center gap-1">Kicks for Kids 406 <ExternalLink className="w-4 h-4 opacity-50" /></div>
                <div className="text-xs text-[#d4a373] font-bold">$50 PER TEAM ($25/PERSON)</div>
              </div>
            </a>
          </motion.div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-16">
        {topThree.length > 0 && (
          <div className="mb-16">
            <h2 className="text-center text-3xl font-black mb-12 text-winter-blue flex items-center justify-center gap-3 uppercase italic tracking-tighter">
              <Trophy className="w-8 h-8" /> Live Leaderboard
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {topThree.map((team, idx) => (
                <motion.div key={team.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.1 }}>
                  <Card className="border-none shadow-2xl relative overflow-hidden group hover:-translate-y-2 transition-all duration-300">
                    <div className={cn("h-3", idx === 0 ? "bg-yellow-400" : idx === 1 ? "bg-slate-300" : "bg-amber-600")} />
                    <CardHeader className="text-center pb-6 bg-white">
                      <div className="mx-auto mb-4 relative">
                        {idx === 0 && <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute -top-6 -right-4 w-12 h-12 text-yellow-400"><Trophy className="w-full h-full" /></motion.div>}
                        <img src={team.avatarUrl} alt={team.name} className="w-24 h-24 rounded-full border-4 border-slate-50 shadow-xl mx-auto" />
                      </div>
                      <CardTitle className="text-2xl font-black text-slate-800">{team.name}</CardTitle>
                      <CardDescription className="font-black text-winter-blue text-xl">{team.totalPoints} POINTS</CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}