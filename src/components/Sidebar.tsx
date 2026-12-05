'use client';

import React from 'react';
import {
  LayoutDashboard, ShieldCheck, Bot, Network, Users, Building2, Cpu,
  TrendingUp, Lightbulb, Calendar, GitBranch, FileText, Film, UserCheck,
  Image as ImageIcon, Video, Music, Scissors, FolderOpen, CheckCircle2,
  Send, Share2, BarChart3, Wallet, FileSpreadsheet, Plug, Workflow, Settings,
  X
} from 'lucide-react';

export const MENU_GROUPS = [
  {
    label: 'Command & Governance',
    items: [
      { id: 'executive-dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
      { id: 'ceo-control', label: 'CEO Control Panel', icon: ShieldCheck },
      { id: 'gm-ai', label: 'General Manager AI', icon: Bot },
      { id: 'org-structure', label: 'Organizational Structure', icon: Network },
      { id: 'ai-staff', label: 'AI Staff Management', icon: Users },
      { id: 'departments', label: 'Department Management', icon: Building2 },
      { id: 'agent-control', label: 'AI Agent Control', icon: Cpu },
    ],
  },
  {
    label: 'Intelligence & Planning',
    items: [
      { id: 'trend-intel', label: 'Trend Intelligence', icon: TrendingUp },
      { id: 'content-ideas', label: 'Content Ideas', icon: Lightbulb },
      { id: 'content-calendar', label: 'Content Calendar', icon: Calendar },
      { id: 'pipeline', label: 'Production Pipeline', icon: GitBranch },
    ],
  },
  {
    label: 'Production Studios',
    items: [
      { id: 'script-studio', label: 'Scriptwriting Studio', icon: FileText },
      { id: 'storyboard-studio', label: 'Storyboard Studio', icon: Film },
      { id: 'character-studio', label: 'Character Design Studio', icon: UserCheck },
      { id: 'image-studio', label: 'AI Image Studio', icon: ImageIcon },
      { id: 'video-studio', label: 'AI Video Production Studio', icon: Video },
      { id: 'audio-studio', label: 'Audio Production Studio', icon: Music },
      { id: 'editing-studio', label: 'Video Editing Studio', icon: Scissors },
      { id: 'asset-library', label: 'Digital Asset Library', icon: FolderOpen },
    ],
  },
  {
    label: 'Quality & Distribution',
    items: [
      { id: 'qc-center', label: 'Quality Control Center', icon: CheckCircle2 },
      { id: 'publishing-center', label: 'Publishing Center', icon: Send },
      { id: 'social-media', label: 'Social Media Management', icon: Share2 },
      { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Operations & System',
    items: [
      { id: 'finance', label: 'Finance & Budget', icon: Wallet },
      { id: 'reports', label: 'Reports & Documents', icon: FileSpreadsheet },
      { id: 'integrations', label: 'API Integration', icon: Plug },
      { id: 'automation', label: 'Automation Center', icon: Workflow },
      { id: 'settings', label: 'System Settings', icon: Settings },
    ],
  },
];

interface SidebarProps {
  activeTab: string;
  setActiveTab: (id: string) => void;
  siteName: string;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}

export default function Sidebar({ activeTab, setActiveTab, siteName, mobileOpen, setMobileOpen }: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#0B132B] text-slate-100 border-r border-slate-800/80 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center font-black text-slate-950 text-sm shadow-lg shadow-cyan-500/20">
                AI
              </div>
              <span className="font-bold text-sm tracking-wide text-white truncate max-w-[170px]">
                {siteName}
              </span>
            </div>
            <p className="text-[11px] text-cyan-400/90 mt-1 font-medium">Autonomous Media Platform</p>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {MENU_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {group.label}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                        active
                          ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm'
                          : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-cyan-400' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span>Status Sistem</span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Autonomous
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
