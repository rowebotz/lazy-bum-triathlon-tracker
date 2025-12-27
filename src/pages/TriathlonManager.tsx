import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TeamManager } from '@/components/triathlon/TeamManager';
import { MiniGolfView } from '@/components/triathlon/MiniGolfView';
import { CornholeBracket } from '@/components/triathlon/CornholeBracket';
import { CribbageManager } from '@/components/triathlon/CribbageManager';
import { LeaderboardTable } from '@/components/triathlon/LeaderboardTable';
import { api } from '@/lib/api-client';
import type { TournamentState } from '@shared/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy, Users, Target, Flag, Calculator } from 'lucide-react';
export function TriathlonManager() {
  const [state, setState] = useState<TournamentState | null>(null);
  const [loading, setLoading] = useState(true);
  const fetchState = async () => {
    try {
      const data = await api<TournamentState>('/api/tournament');
      setState(data);
    } catch (err) {
      console.error('Failed to fetch state', err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchState();
  }, []);
  if (loading) {
    return (
      <AppLayout container>
        <div className="space-y-4">
          <Skeleton className="h-12 w-[300px]" />
          <Skeleton className="h-[400px] w-full" />
        </div>
      </AppLayout>
    );
  }
  return (
    <AppLayout container>
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Lazy Bum Triathlon Hub</h1>
          <p className="text-muted-foreground font-medium">Tournament Management & Live Scores</p>
        </div>
        <div className="flex items-center gap-4 bg-secondary p-1 rounded-lg border">
          <div className="px-3 py-1 flex items-center gap-2 text-sm font-semibold">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Live Sync
          </div>
        </div>
      </div>
      <Tabs defaultValue="leaderboard" className="w-full">
        <TabsList className="grid w-full grid-cols-5 mb-8 h-12 bg-secondary/50 p-1">
          <TabsTrigger value="leaderboard" className="gap-2"><Trophy className="w-4 h-4"/> Standings</TabsTrigger>
          <TabsTrigger value="teams" className="gap-2"><Users className="w-4 h-4"/> Teams</TabsTrigger>
          <TabsTrigger value="golf" className="gap-2"><Target className="w-4 h-4"/> Golf</TabsTrigger>
          <TabsTrigger value="cornhole" className="gap-2"><Flag className="w-4 h-4"/> Cornhole</TabsTrigger>
          <TabsTrigger value="cribbage" className="gap-2"><Calculator className="w-4 h-4"/> Cribbage</TabsTrigger>
        </TabsList>
        <TabsContent value="leaderboard">
          <LeaderboardTable state={state!} />
        </TabsContent>
        <TabsContent value="teams">
          <TeamManager teams={state?.teams || []} onUpdate={fetchState} />
        </TabsContent>
        <TabsContent value="golf">
          <MiniGolfView teams={state?.teams || []} scores={state?.golfScores || {}} onUpdate={fetchState} />
        </TabsContent>
        <TabsContent value="cornhole">
          <CornholeBracket 
            matches={state?.cornholeMatches || []} 
            teams={state?.teams || []} 
            onUpdate={fetchState} 
          />
        </TabsContent>
        <TabsContent value="cribbage">
          <CribbageManager 
            matches={state?.cribbageMatches || []} 
            teams={state?.teams || []} 
            onUpdate={fetchState} 
          />
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
}