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
import { cn } from '@/lib/utils';
export function HomePage() {
  const navigate = useNavigate();
  const [state, setState] = useState<TournamentState | null>(null);
  useEffect(() => {
    api<TournamentState>('/api/tournament')
      .then(setState)
      .catch(console.error);
  }, []);
  const [regOpen, setRegOpen] = useState(false);
  const [regSuccess, setRegSuccess] = useState(false);
  const [formData, setFormData] = useState({ name: '', member1: '', member2: '', avatarUrl: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handlePublicRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api('/api/teams', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      setRegSuccess(true);
      // Refresh local state to show new team if they are in top 3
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
          onSubmit={handlePublicRegister} className="space-y-5 pt-4"
        >
          <div className="bg-winter-blue/5 border border-winter-blue/20 rounded-2xl p-4 flex items-center gap-4 mb-2">
            <div className="w-10 h-10 bg-white rounded-xl shadow-inner flex items-center justify-center p-2 shrink-0">
              <Trophy className="text-winter-blue w-6 h-6" />
            </div>
            <p className="text-[10px] font-bold text-slate-500 leading-tight">
              Fundraiser Entry: <span className="text-winter-blue font-black">$50 per team</span> payable on-site. Supports Kicks for Kids 406.
            </p>
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Team Name</Label>
            <Input
              value={formData.name}
              onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g., The Snow Drifters"
              required
              className="rounded-xl h-12 font-bold"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Player 1</Label>
              <Input
                value={formData.member1}
                onChange={e => setFormData(f => ({ ...f, member1: e.target.value }))}
                placeholder="Name"
                required
                className="rounded-xl h-12 font-bold"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Player 2</Label>
              <Input
                value={formData.member2}
                onChange={e => setFormData(f => ({ ...f, member2: e.target.value }))}
                placeholder="Name"
                className="rounded-xl h-12 font-bold"
              />
            </div>
          </div>
          <AvatarSelector
            selectedUrl={formData.avatarUrl}
            onSelect={(url) => setFormData(f => ({ ...f, avatarUrl: url }))}
          />
          <Button disabled={isSubmitting} type="submit" className="w-full bg-[#d4a373] hover:bg-[#c39262] text-winter-blue font-black h-14 rounded-2xl shadow-xl italic uppercase text-lg">
            {isSubmitting ? "Registering..." : "Join the Gauntlet"}
          </Button>
        </motion.form>
      ) : (
        <motion.div
          key="success"
          initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="text-center py-12 space-y-6"
        >
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <Trophy className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h3 className="text-3xl font-black italic uppercase tracking-tighter text-winter-blue">You're In!</h3>
            <p className="font-bold text-slate-500">Your team has been registered for the 8th Annual Triathlon.</p>
          </div>
          <div className="flex flex-col gap-3">
            <Button onClick={() => navigate('/app')} className="w-full bg-winter-blue hover:bg-blue-700 text-white font-black h-14 rounded-2xl shadow-xl italic uppercase">
              View Leaderboard
            </Button>
            <Button variant="outline" onClick={resetForm} className="w-full border-slate-200 text-slate-500 font-bold h-12 rounded-2xl">
              <RefreshCcw className="w-4 h-4 mr-2" /> Register Another Team
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
  const topThree = useMemo(() => {
    if (!state || !state.teams || state.teams.length === 0) return [];
    const pointScale = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
    // Exact logic sync with LeaderboardTable
    const golfRanks = [...state.teams].sort((a, b) => (state.golfScores[a.id] ?? 999) - (state.golfScores[b.id] ?? 999));
    const cribbageWins: Record<string, number> = {};
    state.cribbageMatches.forEach(m => { cribbageWins[m.winnerId] = (cribbageWins[m.winnerId] || 0) + 1; });
    const cribbageRanks = [...state.teams].sort((a, b) => (cribbageWins[b.id] || 0) - (cribbageWins[a.id] || 0));
    const cornholeValue: Record<string, number> = {};
    state.cornholeMatches.forEach(m => {
      if (m.team1Id) cornholeValue[m.team1Id] = Math.max(cornholeValue[m.team1Id] || 0, m.round);
      if (m.team2Id) cornholeValue[m.team2Id] = Math.max(cornholeValue[m.team2Id] || 0, m.round);
      if (m.winnerId) cornholeValue[m.winnerId] = Math.max(cornholeValue[m.winnerId] || 0, m.round + 1);
    });
    const cornholeRanks = [...state.teams].sort((a, b) => (cornholeValue[b.id] || 0) - (cornholeValue[a.id] || 0));
    return state.teams.map(team => {
      const gIdx = golfRanks.findIndex(t => t.id === team.id);
      const cIdx = cribbageRanks.findIndex(t => t.id === team.id);
      const chIdx = cornholeRanks.findIndex(t => t.id === team.id);
      const gPts = gIdx < 10 && gIdx !== -1 ? pointScale[gIdx] : 0;
      const cPts = cIdx < 10 && cIdx !== -1 ? pointScale[cIdx] : 0;
      const chPts = chIdx < 10 && chIdx !== -1 ? pointScale[chIdx] : 0;
      return { ...team, total: gPts + cPts + chPts };
    }).sort((a, b) => b.total - a.total).slice(0, 3);
  }, [state]);
  const snowflakes = useMemo(() => Array.from({ length: 15 }), []);
  return (
    <div className="min-h-screen bg-winter-blue/5 overflow-x-hidden relative">
      <div className="fixed inset-0 pointer-events-none z-0">
        {snowflakes.map((_, i) => (
          <motion.div
            key={i}
            initial={{ top: -20, left: `${Math.random() * 100}%` }}
            animate={{
              top: '110vh',
              left: `${(Math.random() * 100) + (Math.random() * 10 - 5)}%`,
              rotate: 360
            }}
            transition={{
              duration: 8 + Math.random() * 12,
              repeat: Infinity,
              ease: "linear",
              delay: Math.random() * 10
            }}
            className="absolute text-winter-blue/20"
          >
            <Snowflake size={16 + Math.random() * 16} />
          </motion.div>
        ))}
      </div>
      <div className="bg-gradient-to-b from-winter-blue to-blue-600 text-white py-20 md:py-32 px-4 relative overflow-hidden">
        <div className="max-w-7xl mx-auto text-center space-y-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-block bg-white/20 backdrop-blur-md px-6 py-2 rounded-full border border-white/20 text-white font-bold mb-4"
          >
            Knights of Columbus Council #1259 Presents
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-8xl font-display font-black tracking-tighter leading-none"
          >
            8TH ANNUAL <br />
            <span className="text-ice-white drop-shadow-lg">LAZY BUM</span> <br />
            <span className="text-[#d4a373]">TRIATHLON</span>
          </motion.h1>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 max-w-3xl mx-auto border border-white/20 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm font-bold uppercase tracking-widest">
              <div className="flex flex-col items-center gap-2">
                <Calendar className="w-6 h-6 text-[#d4a373]" />
                <span>Sat Jan 10, 2026</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Trophy className="w-6 h-6 text-[#d4a373]" />
                <span>Reg 12pm | Play 1pm</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <MapPin className="w-6 h-6 text-[#d4a373]" />
                <span>Columbia Club, Billings</span>
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="pt-8 flex flex-col items-center gap-4"
          >
            <div className="flex flex-col md:flex-row gap-4">
              <Button
                size="lg"
                onClick={() => navigate('/app')}
                className="bg-winter-blue hover:bg-blue-700 text-white font-black px-12 h-16 rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 text-xl"
              >
                VIEW HUB
                <ArrowRight className="ml-2 w-6 h-6" />
              </Button>
              <Dialog open={regOpen} onOpenChange={(o) => { setRegOpen(o); if(!o) resetForm(); }}>
                <DialogTrigger asChild>
                  <Button
                    size="lg"
                    className="bg-[#d4a373] hover:bg-[#c39262] text-winter-blue font-black px-12 h-16 rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 text-xl"
                  >
                    REGISTER TEAM
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md rounded-3xl overflow-hidden">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter text-winter-blue text-center">Join the Triathlon</DialogTitle>
                    <DialogDescription className="text-center font-bold text-slate-500">Fast-track your registration below.</DialogDescription>
                  </DialogHeader>
                  {PublicRegForm}
                </DialogContent>
              </Dialog>
            </div>
            <a
              href="https://kicksforkids406.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 bg-white/10 hover:bg-white/20 p-4 rounded-2xl border border-white/10 transition-all"
            >
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center p-2 shadow-inner">
                 <img src="https://api.dicebear.com/7.x/shapes/svg?seed=kicks&backgroundColor=ffffff" alt="Kicks for Kids" className="w-full h-full opacity-80" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-white/60 uppercase">Supporting</div>
                <div className="text-lg font-black text-white flex items-center gap-1">
                  Kicks for Kids 406 <ExternalLink className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
                </div>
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
                <motion.div
                  key={team.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="border-none shadow-2xl relative overflow-hidden group hover:-translate-y-2 transition-all duration-300">
                    <div className={cn("h-3", idx === 0 ? "bg-yellow-400" : idx === 1 ? "bg-slate-300" : "bg-amber-600")} />
                    <CardHeader className="text-center pb-6 bg-white">
                      <div className="mx-auto mb-4 relative">
                        {idx === 0 && <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute -top-6 -right-4 w-12 h-12 text-yellow-400 drop-shadow-md"><Trophy className="w-full h-full" /></motion.div>}
                        <img src={team.avatarUrl} alt={team.name} className="w-24 h-24 rounded-full border-4 border-slate-50 shadow-xl mx-auto" />
                      </div>
                      <CardTitle className="text-2xl font-black text-slate-800">{team.name}</CardTitle>
                      <CardDescription className="font-black text-winter-blue text-xl">{team.total} POINTS</CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-white p-8 rounded-3xl shadow-soft border border-winter-blue/10">
          <div className="space-y-4">
            <h3 className="text-2xl font-black text-winter-blue italic uppercase tracking-tighter">Event Location</h3>
            <div className="flex items-start gap-4">
              <MapPin className="w-6 h-6 text-winter-blue mt-1 shrink-0" />
              <div>
                <p className="font-bold text-slate-800">Columbia Club / St Patrick Council #1259</p>
                <p className="text-slate-600">2216 Grand Ave, Billings MT 59102</p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-2xl font-black text-winter-blue italic uppercase tracking-tighter">Contact & Inquiries</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-winter-blue" />
                <span className="font-bold text-slate-700">Bryce Rowe: (406) 371-3693</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-winter-blue" />
                <span className="font-bold text-slate-700">brycerowe406@gmail.com</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}