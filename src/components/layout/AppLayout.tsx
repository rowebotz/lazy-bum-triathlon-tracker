import React from "react";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Mail, Phone, ExternalLink } from "lucide-react";
type AppLayoutProps = {
  children: React.ReactNode;
  container?: boolean;
  className?: string;
  contentClassName?: string;
};
export function AppLayout({ children, container = false, className, contentClassName }: AppLayoutProps): JSX.Element {
  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar />
      <SidebarInset className={`bg-winter-blue/5 min-h-screen flex flex-col ${className || ""}`}>
        <div className="absolute left-2 top-2 z-20">
          <SidebarTrigger className="bg-white/80 backdrop-blur shadow-sm border" />
        </div>
        <main className={`flex-1 ${container ? "max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 md:py-10 lg:py-12" : ""} ${contentClassName || ""}`}>
          {children}
        </main>
        <footer className="bg-white border-t border-winter-blue/10 py-4 px-6 mt-auto">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-xs font-bold text-slate-500 uppercase tracking-tight">
              <span className="flex items-center gap-1"><Phone size={12} className="text-winter-blue" /> (406) 371-3693</span>
              <span className="flex items-center gap-1"><Mail size={12} className="text-winter-blue" /> brycerowe406@gmail.com</span>
            </div>
            <a 
              href="https://kicksforkids406.com/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <div className="w-8 h-8 bg-winter-blue/5 rounded-lg flex items-center justify-center p-1 border">
                <img src="https://api.dicebear.com/7.x/shapes/svg?seed=kicks" className="opacity-50" alt="Kicks for Kids" />
              </div>
              <div className="text-[10px] font-black leading-tight">
                <p className="text-slate-400">BENEFITTING</p>
                <p className="text-winter-blue">KICKS FOR KIDS 406</p>
              </div>
              <ExternalLink size={10} className="text-slate-300" />
            </a>
          </div>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  );
}