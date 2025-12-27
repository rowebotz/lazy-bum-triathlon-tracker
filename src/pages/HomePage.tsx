import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, Users, Target, Flag, ArrowRight, Medal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { api } from '@/lib/api-client';
import type { TournamentState } from '@shared/types';
import { motion } from 'framer-motion';
export function HomePage() {
  const navigate = useNavigate();
  const [state, setState] = useState<TournamentState | null>(null);
  useEffect(() => {
    api<TournamentState>('/api/tournament')
      .then(setState)
      .catch(console.error);
  }, []);
  const topThree = useMemo(() => {
    if (!state || state.teams.length === 0) return [];
    const pointScale = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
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
      const total = (gIdx < 10 ? pointScale[gIdx] : 0) + (cIdx < 10 ? pointScale[cIdx] : 0) + (chIdx < 10 ? pointScale[chIdx] : 0);
      return { ...team, total };
    }).sort((a, b) => b.total - a.total).slice(0, 3);
  }, [state]);
  const buttonText = state?.status === 'completed' ? 'View Final Results' : 'Enter Tournament Hub';
  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden">
      <div className="bg-[#1a472a] text-white py-16 md:py-24 px-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Trophy className="w-64 h-64 rotate-12" />
        </div>
        <div className="max-w-7xl mx-auto text-center space-y-6 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-[#d4a373] font-medium backdrop-blur-sm border border-white/10"
          >
            <Trophy className="w-4 h-4" />
            <span>Knights of Columbus Annual Event</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-display font-bold tracking-tight"
          >
            Lazy Bum <span className="text-[#d4a373]">Triathlon</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-slate-300 max-w-2xl mx-auto font-light leading-relaxed"
          >
            Cribbage. Cornhole. Mini Golf. One ultimate champion. Tracking the glory of the lazies in real-time.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="pt-8"
          >
            <Button
              size="lg"
              onClick={() => navigate('/app')}
              className="bg-[#d4a373] hover:bg-[#c39262] text-[#1a472a] font-bold px-10 h-14 rounded-xl shadow-lg transition-all hover:scale-105 active:scale-95"
            >
              {buttonText}
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </motion.div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 -mt-10 relative z-20">
        {topThree.length > 0 && (
          <div className="mb-16">
            <h2 className="text-center text-2xl font-bold mb-8 text-[#1a472a] uppercase tracking-widest flex items-center justify-center gap-2">
              <Medal className="w-6 h-6" /> Live Leaderboard
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {topThree.map((team, idx) => (
                <motion.div
                  key={team.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="border-none shadow-soft relative overflow-hidden group hover:shadow-xl transition-all">
                    <div className={cn("h-2", idx === 0 ? "bg-yellow-400" : idx === 1 ? "bg-slate-300" : "bg-amber-600")} />
                    <CardHeader className="text-center pb-2">
                      <div className="mx-auto mb-2 relative">
                        {idx === 0 && <Trophy className="absolute -top-4 -right-2 w-8 h-8 text-yellow-400 drop-shadow-sm" />}
                        <img src={team.avatarUrl} alt={team.name} className="w-20 h-20 rounded-full border-4 border-white shadow-sm mx-auto" />
                      </div>
                      <CardTitle className="text-xl">{team.name}</CardTitle>
                      <CardDescription className="font-bold text-[#1a472a]">{team.total} Points</CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Users, title: 'Team Registry', desc: 'Manage the pairs of lazy athletes participating in today\'s gauntlet.', color: '#1a472a' },
            { icon: Target, title: 'The Arena', desc: 'Real-time scoring for Cornhole brackets and Cribbage match-ups.', color: '#d4a373' },
            { icon: Flag, title: 'Championship', desc: 'Unified leaderboard calculating the ultimate Lazy Bum based on performance.', color: '#1a472a' }
          ].map((item, i) => (
            <Card key={i} className="border-none shadow-soft overflow-hidden">
              <div className="h-2" style={{ backgroundColor: item.color }} />
              <CardHeader>
                <item.icon className="w-10 h-10 mb-2" style={{ color: item.color }} />
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>{item.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}