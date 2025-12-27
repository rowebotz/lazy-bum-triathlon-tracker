import React from "react";
import { Home, Trophy, Users, Target, Grid, Dices, Square } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
export function AppSidebar(): JSX.Element {
  const location = useLocation();
  const currentPath = location.pathname;
  const currentTab = new URLSearchParams(location.search).get('tab');
  return (
    <Sidebar className="border-r border-winter-blue/10">
      <SidebarHeader className="bg-winter-blue text-white p-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur shadow-lg border border-white/20">
            <Trophy className="w-6 h-6 text-ice-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-black tracking-tighter leading-none uppercase italic">Lazy Bum</span>
            <span className="text-[10px] font-bold text-ice-white/70 uppercase tracking-widest">Triathlon Hub</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-3">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 px-2">Navigation</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={currentPath === "/"} className="rounded-xl h-11 px-3">
                <Link to="/" className="gap-3">
                  <Home className="w-5 h-5" />
                  <span className="font-bold">Poster Home</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={currentPath === "/app" && (!currentTab || currentTab === "leaderboard")} className="rounded-xl h-11 px-3">
                <Link to="/app?tab=leaderboard" className="gap-3">
                  <Trophy className="w-5 h-5" />
                  <span className="font-bold">Leaderboard</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup className="mt-6">
          <SidebarGroupLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 px-2">Event Scopes</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={currentPath === "/app" && currentTab === "teams"} className="rounded-xl h-11 px-3">
                <Link to="/app?tab=teams" className="gap-3">
                  <Users className="w-5 h-5" />
                  <span className="font-bold text-sm">Teams & Registration</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={currentPath === "/app" && currentTab === "golf"} className="rounded-xl h-11 px-3">
                <Link to="/app?tab=golf" className="gap-3">
                  <Target className="w-5 h-5" />
                  <span className="font-bold text-sm">Mini Golf Course</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={currentPath === "/app" && currentTab === "cornhole"} className="rounded-xl h-11 px-3">
                <Link to="/app?tab=cornhole" className="gap-3">
                  <Square className="w-5 h-5" />
                  <span className="font-bold text-sm">Cornhole Arena</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={currentPath === "/app" && currentTab === "cribbage"} className="rounded-xl h-11 px-3">
                <Link to="/app?tab=cribbage" className="gap-3">
                  <Dices className="w-5 h-5" />
                  <span className="font-bold text-sm">Cribbage Hall</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-6 bg-slate-50/50">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-sm shadow-green-200" />
            <span className="text-[10px] font-black text-slate-500 uppercase">Live Tracking Active</span>
          </div>
          <p className="text-[9px] font-bold text-slate-400 uppercase leading-tight italic">
            Official Scoring App of the Knights of Columbus #1259
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}