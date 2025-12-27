import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, Users, Target, Flag, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
export function HomePage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <div className="bg-[#1a472a] text-white py-20 px-4">
        <div className="max-w-7xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-[#d4a373] font-medium backdrop-blur-sm border border-white/10">
            <Trophy className="w-4 h-4" />
            <span>Knights of Columbus Annual Event</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight">
            Lazy Bum <span className="text-[#d4a373]">Triathlon</span>
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
            Cribbage. Cornhole. Mini Golf. One ultimate champion. Tracking the glory of the lazies in real-time.
          </p>
          <div className="pt-8">
            <Button 
              size="lg" 
              onClick={() => navigate('/app')}
              className="bg-[#d4a373] hover:bg-[#c39262] text-[#1a472a] font-bold px-10 h-14 rounded-xl shadow-lg transition-all hover:scale-105"
            >
              Enter Tournament Hub
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
      {/* Quick Stats / Info */}
      <div className="max-w-7xl mx-auto px-4 py-16 -mt-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-none shadow-soft overflow-hidden group">
            <div className="h-2 bg-[#1a472a]" />
            <CardHeader>
              <Users className="w-10 h-10 text-[#1a472a] mb-2" />
              <CardTitle>Team Registry</CardTitle>
              <CardDescription>Manage the pairs of lazy athletes participating in today's gauntlet.</CardDescription>
            </CardHeader>
          </Card>
          <Card className="border-none shadow-soft overflow-hidden">
            <div className="h-2 bg-[#d4a373]" />
            <CardHeader>
              <Target className="w-10 h-10 text-[#d4a373] mb-2" />
              <CardTitle>The Arena</CardTitle>
              <CardDescription>Real-time scoring for Cornhole brackets and Cribbage match-ups.</CardDescription>
            </CardHeader>
          </Card>
          <Card className="border-none shadow-soft overflow-hidden">
            <div className="h-2 bg-[#1a472a]" />
            <CardHeader>
              <Flag className="w-10 h-10 text-[#1a472a] mb-2" />
              <CardTitle>Championship</CardTitle>
              <CardDescription>Unified leaderboard calculating the ultimate Lazy Bum based on performance.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
}