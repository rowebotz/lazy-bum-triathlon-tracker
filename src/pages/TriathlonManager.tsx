import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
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
import { Trophy, Users, Target, Flag, Calculator, RefreshCw, Play, CheckCircle, Snowflake, Trash2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
export function TriathlonManager() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [state, setState] = useState<TournamentState | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const activeTab = searchParams.get('tab') || 'leaderboard';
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
  const handleReset = async () => {
    setIsResetting(true);
    try {
      await api('/api/tournament/reset', { method: 'POST' });
      toast.success('Tournament data wiped successfully');
      fetchState();
    } catch (err) {
      toast.error('Failed to reset tournament');
    } finally {
      setIsResetting(false);
    }
  };
  useEffect(() => {
    fetchState();
  }, []);
  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };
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
      <div className="mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-winter-blue/10 pb-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-winter-blue">
            <Snowflake className="w-5 h-5 animate-spin-slow" />
            <span className="text-xs font-black uppercase tracking-widest italic">8th Annual Triathlon</span>
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 italic uppercase flex items-center gap-3">
            Tournament Hub
            {state?.status === 'completed' && <Trophy className="w-8 h-8 text-yellow-500 drop-shadow-sm" />}
          </h1>
          <p className="text-slate-500 font-bold text-sm flex items-center gap-2">
            Proceeds benefit <span className="text-winter-blue underline underline-offset-4 decoration-2">Kicks for Kids 406</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl border-red-200 bg-red-50 hover:bg-red-100 text-red-600 h-10 px-4 font-bold"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Reset Data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-2xl max-w-sm">
              <AlertDialogHeader>
                <div className="flex justify-center mb-4">
                   <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                      <AlertTriangle className="text-red-600 w-6 h-6" />
                   </div>
                </div>
                <AlertDialogTitle className="text-center font-black uppercase italic tracking-tighter text-red-600">Irreversible Action</AlertDialogTitle>
                <AlertDialogDescription className="text-center font-bold text-slate-500">
                  This will delete all teams, scores, and brackets. The tournament will return to registration phase.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex-col sm:flex-col gap-2 pt-4">
                <AlertDialogAction onClick={handleReset} className="bg-red-600 hover:bg-red-700 text-white font-black h-12 rounded-xl">
                  DELETE EVERYTHING
                </AlertDialogAction>
                <AlertDialogCancel className="font-bold border-slate-200 h-12 rounded-xl">Cancel</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchState}
            disabled={refreshing}
            className="rounded-xl border-winter-blue/20 bg-white hover:bg-winter-blue/5 h-10 px-4 font-bold"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {state?.status === 'registration' && state.teams.length >= 2 && (
            <Button size="sm" className="bg-winter-blue hover:bg-blue-700 text-white rounded-xl h-10 px-6 font-bold shadow-lg shadow-blue-200" onClick={() => updateStatus('active')}>
              <Play className="w-4 h-4 mr-2" /> Start Events
            </Button>
          )}
          {state?.status === 'active' && (
            <Button size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-white rounded-xl h-10 px-6 font-bold shadow-lg shadow-yellow-100" onClick={() => updateStatus('completed')}>
              <CheckCircle className="w-4 h-4 mr-2" /> Finalize Results
            </Button>
          )}
          <div className="px-4 py-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest bg-white border border-winter-blue/10 rounded-xl shadow-sm">
            <div className={`w-2 h-2 rounded-full ${state?.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`} />
            {state?.status}
          </div>
        </div>
      </div>
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <div className="overflow-x-auto pb-2 mb-8 no-scrollbar">
          <TabsList className="flex w-max lg:w-full h-14 bg-winter-blue/5 p-1.5 rounded-2xl border border-winter-blue/10">
            <TabsTrigger value="leaderboard" className="gap-2 px-6 rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:text-winter-blue data-[state=active]:shadow-sm">
              <Trophy className="w-4 h-4"/> Standings
            </TabsTrigger>
            <TabsTrigger value="teams" className="gap-2 px-6 rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:text-winter-blue data-[state=active]:shadow-sm">
              <Users className="w-4 h-4"/> Teams
            </TabsTrigger>
            <TabsTrigger value="golf" className="gap-2 px-6 rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:text-winter-blue data-[state=active]:shadow-sm">
              <Target className="w-4 h-4"/> Golf
            </TabsTrigger>
            <TabsTrigger value="cornhole" className="gap-2 px-6 rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:text-winter-blue data-[state=active]:shadow-sm">
              <Flag className="w-4 h-4"/> Cornhole
            </TabsTrigger>
            <TabsTrigger value="cribbage" className="gap-2 px-6 rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:text-winter-blue data-[state=active]:shadow-sm">
              <Calculator className="w-4 h-4"/> Cribbage
            </TabsTrigger>
          </TabsList>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="bg-white/40 backdrop-blur-sm rounded-3xl p-1 border border-winter-blue/5 min-h-[500px]"
          >
            {state && (
              <>
                <TabsContent value="leaderboard" className="mt-0">
                  <LeaderboardTable state={state} />
                </TabsContent>
                <TabsContent value="teams" className="mt-0 p-4">
                  <TeamManager teams={state.teams || []} onUpdate={fetchState} />
                </TabsContent>
                <TabsContent value="golf" className="mt-0 p-4">
                  <MiniGolfView teams={state.teams || []} scores={state.golfScores || {}} onUpdate={fetchState} />
                </TabsContent>
                <TabsContent value="cornhole" className="mt-0 p-4">
                  <CornholeBracket
                    matches={state.cornholeMatches || []}
                    teams={state.teams || []}
                    onUpdate={fetchState}
                  />
                </TabsContent>
                <TabsContent value="cribbage" className="mt-0 p-4">
                  <CribbageManager
                    matches={state.cribbageMatches || []}
                    teams={state.teams || []}
                    onUpdate={fetchState}
                  />
                </TabsContent>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </Tabs>
    </AppLayout>
  );
}