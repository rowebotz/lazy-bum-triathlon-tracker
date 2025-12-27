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
import { Trophy, Users, Target, Flag, Calculator, RefreshCw, Play, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
export function TriathlonManager() {
  const [state, setState] = useState<TournamentState | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const fetchState = async () => {
    setRefreshing(true);
    try {
      const data = await api<TournamentState>('/api/tournament');
      setState(data);
    } catch (err) {
      console.error('Failed to fetch state', err);
    } finally {
      setLoading(false);
      setTimeout(() => setRefreshing(false), 500);
    }
  };
  const updateStatus = async (newStatus: TournamentState['status']) => {
    try {
      await api('/api/tournament/status', {
        method: 'POST',
        body: JSON.stringify({ status: newStatus })
      });
      toast.success(`Tournament is now ${newStatus}`);
      fetchState();
    } catch (err) {
      toast.error('Failed to update status');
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
      <div className="mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Triathlon Hub
            {state?.status === 'completed' && <Trophy className="w-6 h-6 text-yellow-500" />}
          </h1>
          <p className="text-muted-foreground font-medium">Manage the Knights of Columbus Tournament</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={fetchState}
            disabled={refreshing}
            className="bg-white"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {state?.status === 'registration' && state.teams.length >= 2 && (
            <Button size="sm" className="bg-[#1a472a] text-white" onClick={() => updateStatus('active')}>
              <Play className="w-4 h-4 mr-2" /> Start Tournament
            </Button>
          )}
          {state?.status === 'active' && (
            <Button size="sm" className="bg-yellow-600 text-white" onClick={() => updateStatus('completed')}>
              <CheckCircle className="w-4 h-4 mr-2" /> Finalize Results
            </Button>
          )}
          <div className="px-3 py-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider bg-white border rounded-lg shadow-sm">
            <div className={`w-2 h-2 rounded-full ${state?.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`} />
            {state?.status}
          </div>
        </div>
      </div>
      <Tabs defaultValue="leaderboard" className="w-full">
        <div className="overflow-x-auto pb-1 mb-8">
          <TabsList className="flex w-max lg:w-full h-12 bg-secondary/50 p-1">
            <TabsTrigger value="leaderboard" className="gap-2 min-w-[120px]"><Trophy className="w-4 h-4"/> Standings</TabsTrigger>
            <TabsTrigger value="teams" className="gap-2 min-w-[120px]"><Users className="w-4 h-4"/> Teams</TabsTrigger>
            <TabsTrigger value="golf" className="gap-2 min-w-[120px]"><Target className="w-4 h-4"/> Golf</TabsTrigger>
            <TabsTrigger value="cornhole" className="gap-2 min-w-[120px]"><Flag className="w-4 h-4"/> Cornhole</TabsTrigger>
            <TabsTrigger value="cribbage" className="gap-2 min-w-[120px]"><Calculator className="w-4 h-4"/> Cribbage</TabsTrigger>
          </TabsList>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key="tab-content"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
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
          </motion.div>
        </AnimatePresence>
      </Tabs>
    </AppLayout>
  );
}