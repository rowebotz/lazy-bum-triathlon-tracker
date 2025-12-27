import React from "react";
import { Home, Trophy, Users, Settings, Target, Flag, Calculator } from "lucide-react";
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
  return (
    <Sidebar className="border-r border-slate-200">
      <SidebarHeader className="bg-[#1a472a] text-white p-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-[#d4a373] flex items-center justify-center">
            <Trophy className="w-5 h-5 text-[#1a472a]" />
          </div>
          <span className="text-sm font-bold tracking-tight">Lazy Bum Tracker</span>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Main</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={location.pathname === "/"}>
                <Link to="/"><Home className="w-4 h-4" /> <span>Dashboard</span></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={location.pathname === "/app"}>
                <Link to="/app"><Trophy className="w-4 h-4" /> <span>Tournament Hub</span></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup className="mt-4">
          <SidebarGroupLabel className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Event Modules</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app"><Users className="w-4 h-4" /> <span>Teams</span></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app"><Target className="w-4 h-4" /> <span>Mini Golf</span></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem className="opacity-40 grayscale pointer-events-none">
              <SidebarMenuButton asChild>
                <span className="flex items-center gap-2"><Flag className="w-4 h-4" /> <span>Cornhole</span></span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem className="opacity-40 grayscale pointer-events-none">
              <SidebarMenuButton asChild>
                <span className="flex items-center gap-2"><Calculator className="w-4 h-4" /> <span>Cribbage</span></span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4 bg-slate-50">
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
          System Operational
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}