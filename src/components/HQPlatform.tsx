'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import VideoStudioEditor from './VideoStudioEditor';
import { HQDatabase, AIAgent, ContentIdea, ContentProject, UserRole, CommandHistoryEntry } from '@/lib/types';
import {
  Menu, Send, Plus, Trash2, Edit3, CheckCircle, XCircle, Play,
  Download, RefreshCw, AlertTriangle, Shield, Sparkles, DollarSign
} from 'lucide-react';

export default function HQPlatform() {
  const [db, setDb] = useState<HQDatabase | null>(null);
  const [activeTab, setActiveTab] = useState('executive-dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [role, setRole] = useState<UserRole>('CEO');
  const [gmInput, setGmInput] = useState('');
  const [gmLoading, setGmLoading] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('auto');
  const [latestCommandResult, setLatestCommandResult] = useState<CommandHistoryEntry | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<AIAgent | null>(null);
  const [producingVideos, setProducingVideos] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const fetchDB = async () => {
    const res = await fetch('/api/hq');
    const data = await res.json();
    setDb(data);
  };

  useEffect(() => {
    fetchDB();
  }, []);

  const saveDBPatch = async (patch: Partial<HQDatabase>, message = 'Perubahan disimpan ke database.') => {
    const res = await fetch('/api/hq', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (json.ok) {
      setDb(json.data);
      showToast(message);
    }
  };

  const handleGMCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = gmInput.trim();
    if (!trimmed) return;
    setGmLoading(true);
    const now = new Date().toISOString();
    setLatestCommandResult({
      id: `temp-${Date.now()}`,
      command: trimmed,
      status: 'Running',
      assignedAgentId: selectedAgentId === 'auto' ? 'auto' : selectedAgentId,
      assignedAgentName:
        selectedAgentId === 'auto'
          ? 'Auto-Detect'
          : db?.agents.find((a) => a.id === selectedAgentId)?.name || selectedAgentId,
      provider: 'resolving...',
      executionTimeMs: 0,
      response: 'Menjalankan perintah CEO...',
      createdAt: now,
      updatedAt: now,
    });
    try {
      const res = await fetch('/api/agents/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: selectedAgentId === 'auto' ? undefined : selectedAgentId,
          taskPrompt: trimmed,
          command: trimmed,
        }),
      });
      const json = await res.json();
      if (json.commandEntry) {
        setLatestCommandResult(json.commandEntry);
      } else {
        setLatestCommandResult({
          id: `res-${Date.now()}`,
          command: trimmed,
          status: json.ok ? 'Completed' : 'Failed',
          assignedAgentId: json.assignedAgentId || 'gm-ai',
          assignedAgentName: json.assignedAgentName || 'General Manager AI',
          provider: json.provider || 'unknown',
          model: json.model,
          executionTimeMs: json.executionTimeMs || 0,
          response: json.output || '',
          error: json.error,
          createdAt: now,
          updatedAt: new Date().toISOString(),
        });
      }
      if (json.ok) {
        setGmInput('');
        showToast(`Perintah selesai dieksekusi oleh ${json.assignedAgentName || 'Agent'}!`);
      } else {
        showToast(`Perintah gagal: ${json.error || 'Unknown error'}`);
      }
      await fetchDB();
    } catch (err) {
      setLatestCommandResult({
        id: `err-${Date.now()}`,
        command: trimmed,
        status: 'Failed',
        assignedAgentId: selectedAgentId,
        assignedAgentName: 'System',
        provider: 'none',
        executionTimeMs: 0,
        response: '',
        error: String(err),
        createdAt: now,
        updatedAt: new Date().toISOString(),
      });
      showToast('Gagal menghubungi /api/agents/run');
    } finally {
      setGmLoading(false);
    }
  };

  const handleProduceVideos = async () => {
    setProducingVideos(true);
    try {
      const res = await fetch('/api/videos/produce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const json = await res.json();
      if (json.ok) {
        await fetchDB();
        showToast(json.message);
      }
    } finally {
      setProducingVideos(false);
    }
  };

  const exportCSV = (filename: string, rows: string[][]) => {
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!db) {
    return (
      <div className="min-h-screen bg-[#0B132B] text-white flex items-center justify-center">
        <div className="flex items-center gap-3 text-cyan-400 font-semibold">
          <RefreshCw className="w-5 h-5 animate-spin" />
          Memuat AI EDUCATIONAL MEDIA HQ...
        </div>
      </div>
    );
  }

  const totalSpent = db.transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amountUsd, 0);
  const totalRevenue = db.transactions.filter((t) => t.type === 'revenue').reduce((s, t) => s + t.amountUsd, 0);
  const runningTasks = db.tasks.filter((t) => t.status === 'in_progress' || t.status === 'pending').length;
  const failedTasks = db.tasks.filter((t) => t.status === 'failed').length;
  const completedVideos = db.projects.filter((p) => Boolean(p.outputVideoPath)).length;
  const publishedVideos = db.projects.filter((p) => p.status === 'published').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        siteName={db.siteConfig.siteName}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200 px-4 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-sm lg:text-base font-bold text-[#0B132B] uppercase tracking-wide">
                {activeTab.replace(/-/g, ' ')}
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">{db.siteConfig.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs">
              <Shield className="w-3.5 h-3.5 text-cyan-600" />
              <span className="font-medium text-slate-700">{db.siteConfig.ceoEmail}</span>
            </div>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="text-xs font-semibold bg-[#0B132B] text-cyan-300 px-3 py-1.5 rounded-lg border border-slate-700"
            >
              <option value="CEO">Role: CEO / Owner</option>
              <option value="GENERAL_MANAGER">Role: General Manager AI</option>
              <option value="AI_STAFF">Role: AI Staff</option>
            </select>
          </div>
        </header>

        {toast && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#0B132B] text-cyan-300 border border-cyan-500/40 px-4 py-3 rounded-xl shadow-xl text-sm font-medium">
            {toast}
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* EXECUTIVE DASHBOARD & CEO CONTROL PANEL */}
          {(activeTab === 'executive-dashboard' || activeTab === 'ceo-control') && (
            <div className="space-y-6">
              {/* CEO Command Bar */}
              <div className="bg-gradient-to-r from-[#0B132B] to-[#1C2541] rounded-2xl p-6 text-white shadow-lg border border-slate-800">
                <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-4 h-4" /> CEO Command Center → General Manager AI
                </div>
                <form onSubmit={handleGMCommand} className="flex flex-col sm:flex-row gap-3">
                  <select
                    value={selectedAgentId}
                    onChange={(e) => setSelectedAgentId(e.target.value)}
                    className="bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
                    aria-label="Pilih Agent"
                  >
                    <option value="auto">Auto-Detect Agent</option>
                    <option value="gm-ai">General Manager AI</option>
                    {db.agents.map((ag) => (
                      <option key={ag.id} value={ag.id}>
                        {ag.name} ({ag.roleTitle})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={gmInput}
                    onChange={(e) => setGmInput(e.target.value)}
                    placeholder="Contoh: Aria, berikan 3 tren pendidikan SD Indonesia"
                    className="flex-1 bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    disabled={gmLoading}
                    className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-6 py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    {gmLoading ? 'Memproses...' : 'Kirim Perintah'}
                  </button>
                </form>
                <p className="text-xs text-slate-400 mt-2">
                  Contoh: &ldquo;Aria, berikan 3 tren pendidikan SD Indonesia&rdquo;
                </p>
              </div>

              {/* CEO Results Panel */}
              {(() => {
                const activeResult = latestCommandResult || db.commandHistory?.[0] || null;
                if (!activeResult) return null;
                const statusColors: Record<string, string> = {
                  Pending: 'bg-slate-100 text-slate-700 border-slate-300',
                  Running: 'bg-amber-100 text-amber-800 border-amber-300',
                  Completed: 'bg-emerald-100 text-emerald-800 border-emerald-300',
                  Failed: 'bg-rose-100 text-rose-800 border-rose-300',
                };
                return (
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <h2 className="font-bold text-[#0B132B] text-base flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-cyan-600" /> CEO Results Panel
                      </h2>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                          statusColors[activeResult.status] || statusColors.Pending
                        }`}
                      >
                        {activeResult.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                        <div className="text-slate-500 font-medium">Assigned Agent</div>
                        <div className="text-sm font-bold text-[#0B132B] mt-0.5">
                          {activeResult.assignedAgentName}
                        </div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                        <div className="text-slate-500 font-medium">Provider</div>
                        <div className="text-sm font-bold text-[#0B132B] mt-0.5 uppercase">
                          {activeResult.provider}
                          {activeResult.model ? ` (${activeResult.model})` : ''}
                        </div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                        <div className="text-slate-500 font-medium">Execution Time</div>
                        <div className="text-sm font-bold text-[#0B132B] mt-0.5">
                          {activeResult.executionTimeMs > 0
                            ? `${(activeResult.executionTimeMs / 1000).toFixed(2)}s (${activeResult.executionTimeMs}ms)`
                            : activeResult.status === 'Running'
                              ? 'Running...'
                              : '0ms'}
                        </div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                        <div className="text-slate-500 font-medium">Status</div>
                        <div className="text-sm font-bold text-[#0B132B] mt-0.5">
                          {activeResult.status}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Command
                      </div>
                      <div className="bg-slate-900 text-cyan-300 rounded-xl px-4 py-2.5 text-sm font-medium">
                        &ldquo;{activeResult.command}&rdquo;
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Response
                      </div>
                      {activeResult.error ? (
                        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 text-sm whitespace-pre-wrap">
                          {activeResult.error}
                        </div>
                      ) : (
                        <div className="bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-4 text-sm whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                          {activeResult.response || 'Belum ada output.'}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Command History (Latest 20) */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-[#0B132B] text-base">
                    Command History (Latest 20)
                  </h2>
                  <span className="text-xs text-slate-500">
                    Total: {db.commandHistory?.length || 0} perintah
                  </span>
                </div>
                {!db.commandHistory || db.commandHistory.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Belum ada riwayat perintah. Kirim perintah melalui CEO Command Center di atas.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                    {db.commandHistory.slice(0, 20).map((item) => {
                      const badgeClass =
                        item.status === 'Completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.status === 'Failed'
                            ? 'bg-rose-100 text-rose-800'
                            : item.status === 'Running'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700';
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setLatestCommandResult(item)}
                          className="w-full text-left py-3 px-2 hover:bg-slate-50 rounded-lg transition flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-[#0B132B] truncate">
                              {item.command}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              Agent: <span className="font-medium text-slate-700">{item.assignedAgentName}</span> · Provider:{' '}
                              <span className="uppercase font-medium text-slate-700">{item.provider}</span> ·{' '}
                              {item.executionTimeMs}ms
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${badgeClass}`}>
                              {item.status}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {new Date(item.createdAt).toLocaleTimeString('id-ID')}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* KPI Cards from Actual DB */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total AI Staff', value: db.agents.length, sub: '18 Agen Aktif' },
                  { label: 'Total Departemen', value: db.departments.length, sub: '8 Departemen' },
                  { label: 'Total Ide Konten', value: db.ideas.length, sub: 'Dari Riset Tren' },
                  { label: 'Konten dalam Produksi', value: db.projects.length, sub: '4 Divisi Bisnis' },
                  { label: 'Video Selesai (Lokal)', value: completedVideos, sub: 'output/videos/' },
                  { label: 'Video Dipublikasikan', value: publishedVideos, sub: 'Butuh Approval CEO' },
                  { label: 'Tugas Berjalan', value: runningTasks, sub: `Gagal: ${failedTasks}` },
                  { label: 'Anggaran Tersedia', value: `$${(db.siteConfig.monthlyBudgetUsd - totalSpent).toFixed(2)}`, sub: `Terpakai: $${totalSpent.toFixed(2)} | Omzet: $${totalRevenue.toFixed(2)}` },
                ].map((card) => (
                  <div key={card.label} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                    <div className="text-xs font-medium text-slate-500">{card.label}</div>
                    <div className="text-2xl font-extrabold text-[#0B132B] mt-1">{card.value}</div>
                    <div className="text-[11px] text-cyan-700 font-medium mt-1">{card.sub}</div>
                  </div>
                ))}
              </div>

              {/* Quick Action: Produce 3 Local Videos */}
              <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-bold text-[#0B132B]">Produksi Video Otomatis (Folder Lokal)</h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Hasilkan & simpan 3 produk video edukasi perdana ke folder <code className="bg-slate-100 px-1.5 py-0.5 rounded">output/videos/</code> secara otomatis.
                  </p>
                </div>
                <button
                  onClick={handleProduceVideos}
                  disabled={producingVideos}
                  className="bg-[#0B132B] hover:bg-slate-800 text-cyan-300 font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shrink-0"
                >
                  <Play className="w-4 h-4" />
                  {producingVideos ? 'Memproduksi...' : 'Jalankan Produksi 3 Video'}
                </button>
              </div>
            </div>
          )}

          {/* GENERAL MANAGER AI */}
          {activeTab === 'gm-ai' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-[#0B132B] mb-2">General Manager AI — Orchestration Engine</h2>
                <p className="text-sm text-slate-600 mb-4">
                  Pusat koordinasi seluruh 18 AI Agent. Menerima instruksi CEO, memecah pekerjaan, menjalankan paralel/berurutan, dan menyusun laporan.
                </p>
                <div className="space-y-3">
                  {db.gmCommands.map((c) => (
                    <div key={c.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="text-xs font-bold text-[#0B132B]">CEO: {c.command}</div>
                      <div className="text-xs text-slate-700 bg-white p-3 rounded-lg border border-slate-200">
                        <span className="font-semibold text-cyan-700">GM AI:</span> {c.response}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ORGANIZATIONAL STRUCTURE */}
          {activeTab === 'org-structure' && (
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-[#0B132B]">Struktur Organisasi Digital</h2>
              <div className="flex flex-col items-center space-y-4">
                <div className="px-6 py-3 rounded-xl bg-[#0B132B] text-white font-bold text-sm border-2 border-cyan-400 shadow">
                  👑 CEO / OWNER ({db.siteConfig.ceoEmail})
                </div>
                <div className="w-0.5 h-6 bg-slate-300" />
                <div className="px-6 py-3 rounded-xl bg-cyan-600 text-white font-bold text-sm shadow">
                  🤖 GENERAL MANAGER AI (Orchestration Engine)
                </div>
                <div className="w-0.5 h-6 bg-slate-300" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
                  {db.departments.map((dept) => {
                    const deptAgents = db.agents.filter((a) => a.departmentId === dept.id);
                    return (
                      <div key={dept.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                        <div className="text-xs font-bold text-[#0B132B] uppercase">{dept.name}</div>
                        <div className="mt-2 space-y-1.5">
                          {deptAgents.map((a) => (
                            <div key={a.id} className="text-xs bg-white p-2 rounded-lg border border-slate-200 flex items-center justify-between">
                              <span>{a.avatar} {a.name} — {a.roleTitle}</span>
                              <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* AI STAFF MANAGEMENT (18 AGENTS + PROFILE + EDITABLE) */}
          {(activeTab === 'ai-staff' || activeTab === 'agent-control') && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {db.agents.map((agent) => (
                  <div
                    key={agent.id}
                    onClick={() => setSelectedAgent(agent)}
                    className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:border-cyan-400 cursor-pointer transition"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-xl">
                          {agent.avatar}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-[#0B132B]">{agent.name}</div>
                          <div className="text-xs text-cyan-700 font-medium">{agent.roleTitle}</div>
                        </div>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        agent.status === 'online' ? 'bg-emerald-100 text-emerald-700' :
                        agent.status === 'working' ? 'bg-cyan-100 text-cyan-700' :
                        agent.status === 'waiting' ? 'bg-amber-100 text-amber-700' :
                        'bg-rose-100 text-rose-700'
                      }`}>
                        {agent.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-3 line-clamp-2">{agent.jobDescription}</p>
                    <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <span>KPI: <strong className="text-slate-800">{agent.kpiScore}%</strong></span>
                      <span>Selesai: <strong className="text-slate-800">{agent.tasksCompleted}</strong></span>
                    </div>
                  </div>
                ))}
              </div>

              {selectedAgent && (
                <div className="bg-white rounded-2xl p-6 border-2 border-cyan-500 shadow-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-[#0B132B]">
                      {selectedAgent.avatar} Profil Staf AI: {selectedAgent.name} ({selectedAgent.roleTitle})
                    </h3>
                    <button onClick={() => setSelectedAgent(null)} className="text-xs text-slate-500 hover:text-slate-800">
                      Tutup
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="font-semibold text-slate-700">Nama Staf</label>
                      <input
                        className="w-full mt-1 p-2 border rounded-lg"
                        value={selectedAgent.name}
                        onChange={(e) => setSelectedAgent({ ...selectedAgent, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700">Status Aktivitas</label>
                      <select
                        className="w-full mt-1 p-2 border rounded-lg"
                        value={selectedAgent.status}
                        onChange={(e) => setSelectedAgent({ ...selectedAgent, status: e.target.value as AIAgent['status'] })}
                      >
                        <option value="online">online</option>
                        <option value="working">working</option>
                        <option value="waiting">waiting</option>
                        <option value="failed">failed</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="font-semibold text-slate-700">Instruksi Sistem</label>
                      <textarea
                        className="w-full mt-1 p-2 border rounded-lg"
                        rows={2}
                        value={selectedAgent.systemInstruction}
                        onChange={(e) => setSelectedAgent({ ...selectedAgent, systemInstruction: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="text-xs bg-slate-50 p-3 rounded-lg border">
                    <strong>Laporan ke General Manager:</strong> {selectedAgent.latestReportToGM}
                  </div>
                  <button
                    onClick={() => {
                      const updated = db.agents.map((a) => (a.id === selectedAgent.id ? selectedAgent : a));
                      saveDBPatch({ agents: updated }, `Profil ${selectedAgent.name} diperbarui.`);
                    }}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-lg text-xs font-bold"
                  >
                    Simpan Perubahan Staf
                  </button>
                </div>
              )}
            </div>
          )}

          {/* DEPARTMENTS & DIVISIONS */}
          {activeTab === 'departments' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {db.departments.map((d) => (
                <div key={d.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="text-xs font-bold text-cyan-700">{d.code}</div>
                  <div className="font-bold text-base text-[#0B132B]">{d.name}</div>
                  <p className="text-xs text-slate-600 mt-1">{d.description}</p>
                </div>
              ))}
            </div>
          )}

          {/* TREND INTELLIGENCE & CONTENT IDEAS */}
          {(activeTab === 'trend-intel' || activeTab === 'content-ideas') && (
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-[#0B132B]">Trend Intelligence & Content Ideas (Skor 0–100)</h2>
                <button
                  onClick={() => {
                    const newIdea: ContentIdea = {
                      id: `idea-${Date.now()}`,
                      title: 'Ide Konten Edukasi Baru',
                      division: 'KIDS EDUCATION',
                      source: 'Manual / AI Trend',
                      targetAge: '4-8 Tahun',
                      score: 91,
                      status: 'top_10',
                      createdAt: new Date().toISOString().slice(0, 10),
                    };
                    saveDBPatch({ ideas: [newIdea, ...db.ideas] }, 'Ide konten baru ditambahkan.');
                  }}
                  className="bg-[#0B132B] text-cyan-300 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Tambah Ide
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-600 uppercase">
                    <tr>
                      <th className="p-3">Judul Ide</th>
                      <th className="p-3">Divisi</th>
                      <th className="p-3">Target Usia</th>
                      <th className="p-3">Skor</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {db.ideas.map((idea) => (
                      <tr key={idea.id}>
                        <td className="p-3 font-medium">{idea.title}</td>
                        <td className="p-3">{idea.division}</td>
                        <td className="p-3">{idea.targetAge}</td>
                        <td className="p-3 font-bold text-cyan-700">{idea.score}/100</td>
                        <td className="p-3">{idea.status}</td>
                        <td className="p-3">
                          <button
                            onClick={() => saveDBPatch({ ideas: db.ideas.filter((i) => i.id !== idea.id) }, 'Ide dihapus.')}
                            className="text-rose-600 hover:text-rose-800"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PRODUCTION PIPELINE & STUDIOS */}
          {['video-studio', 'editing-studio', 'audio-studio'].includes(activeTab) && (
            <VideoStudioEditor
              projects={db.projects}
              onSaveProject={async (updated) => {
                const updatedProjects = db.projects.map((p) => (p.id === updated.id ? updated : p));
                await saveDBPatch({ projects: updatedProjects }, `Proyek "${updated.title}" diperbarui.`);
              }}
              onRenderVideo={async (projectId) => {
                const res = await fetch('/api/videos/produce', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ projectId }),
                });
                const json = await res.json();
                if (json.ok) {
                  await fetchDB();
                  showToast(json.message);
                }
              }}
            />
          )}

          {[
            'pipeline', 'content-calendar', 'script-studio', 'storyboard-studio',
            'character-studio', 'image-studio', 'video-studio', 'audio-studio',
            'editing-studio', 'asset-library',
          ].includes(activeTab) && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="font-bold text-[#0B132B] uppercase">{activeTab.replace(/-/g, ' ')}</h2>
                    <p className="text-xs text-slate-500">
                      Siklus Otomatis: TREND → RESEARCH → PLANNING → SCRIPT → STORYBOARD → VISUAL → AUDIO → VIDEO → QC → APPROVAL → PUBLISHING
                    </p>
                  </div>
                  <button
                    onClick={handleProduceVideos}
                    disabled={producingVideos}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    {producingVideos ? 'Merender...' : 'Render 3 Video ke output/videos/'}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {db.projects.map((p) => (
                    <div key={p.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-cyan-700">{p.division}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-200 font-semibold">{p.format} • {p.platform}</span>
                      </div>
                      <div className="font-bold text-sm text-[#0B132B]">{p.title}</div>
                      <p className="text-xs text-slate-600">{p.scriptBody}</p>
                      <div className="text-[11px] text-slate-500">
                        Jadwal: <strong>{p.scheduledDate}</strong> | QC: <strong>{p.qcScore ?? '-'}/100</strong>
                      </div>
                      {p.outputVideoPath && (
                        <div className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 p-2 rounded border border-emerald-200">
                          Tersimpan: {p.outputVideoPath}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* QUALITY CONTROL & PUBLISHING APPROVAL */}
          {(activeTab === 'qc-center' || activeTab === 'publishing-center' || activeTab === 'social-media') && (
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h2 className="font-bold text-[#0B132B]">Quality Control & CEO Publishing Approval Center</h2>
              <p className="text-xs text-slate-600">
                Semua publikasi ke YouTube, TikTok, dan Instagram wajib mendapat persetujuan CEO ({db.siteConfig.ceoEmail}).
              </p>
              <div className="space-y-3">
                {db.approvals.map((app) => (
                  <div key={app.id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-sm text-[#0B132B]">{app.projectTitle}</div>
                      <div className="text-xs text-slate-500">
                        Platform: <strong>{app.platform}</strong> • Diajukan oleh: {app.requestedBy}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        app.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                        app.status === 'rejected' ? 'bg-rose-100 text-rose-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {app.status.toUpperCase()}
                      </span>
                      {app.status === 'pending' && (
                        <>
                          <button
                            onClick={() => {
                              const updated = db.approvals.map((a) => (a.id === app.id ? { ...a, status: 'approved' as const } : a));
                              saveDBPatch({ approvals: updated }, `Publikasi "${app.projectTitle}" disetujui CEO.`);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Setujui
                          </button>
                          <button
                            onClick={() => {
                              const updated = db.approvals.map((a) => (a.id === app.id ? { ...a, status: 'rejected' as const } : a));
                              saveDBPatch({ approvals: updated }, `Publikasi "${app.projectTitle}" ditolak.`);
                            }}
                            className="bg-rose-600 hover:bg-rose-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Tolak
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FINANCE & BUDGET */}
          {activeTab === 'finance' && (
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-[#0B132B] flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-cyan-600" /> Finance & Hybrid Business Model
                </h2>
                <div className="text-xs font-semibold text-slate-600">
                  Anggaran: ${db.siteConfig.monthlyBudgetUsd} | Pengeluaran: ${totalSpent.toFixed(2)} | Pendapatan: ${totalRevenue.toFixed(2)}
                </div>
              </div>
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 uppercase text-slate-600">
                  <tr>
                    <th className="p-3">Tanggal</th>
                    <th className="p-3">Tipe</th>
                    <th className="p-3">Kategori</th>
                    <th className="p-3">Deskripsi</th>
                    <th className="p-3">Jumlah (USD)</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {db.transactions.map((t) => (
                    <tr key={t.id}>
                      <td className="p-3">{t.date}</td>
                      <td className="p-3 font-bold uppercase">{t.type}</td>
                      <td className="p-3">{t.category}</td>
                      <td className="p-3">{t.description}</td>
                      <td className="p-3 font-bold">${t.amountUsd.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ANALYTICS & REPORTS */}
          {(activeTab === 'analytics' || activeTab === 'reports') && (
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-[#0B132B]">Laporan Harian, Mingguan, Bulanan & Ekspor</h2>
                <button
                  onClick={() =>
                    exportCSV('laporan-ai-media-hq.csv', [
                      ['ID', 'Judul', 'Divisi', 'Platform', 'QC Score', 'Status'],
                      ...db.projects.map((p) => [p.id, p.title, p.division, p.platform, String(p.qcScore ?? 0), p.status]),
                    ])
                  }
                  className="bg-[#0B132B] text-cyan-300 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2"
                >
                  <Download className="w-4 h-4" /> Ekspor CSV / Excel
                </button>
              </div>
              <p className="text-xs text-slate-600">
                Seluruh angka dihitung langsung dari database operasional aktual.
              </p>
            </div>
          )}

          {/* API INTEGRATION & AUTOMATION CENTER */}
          {(activeTab === 'integrations' || activeTab === 'automation') && (
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h2 className="font-bold text-[#0B132B]">API Integration (Free Tier & Open Source First)</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {db.integrations.map((intg) => (
                  <div key={intg.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#0B132B]">{intg.provider}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        intg.status === 'connected' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {intg.status === 'connected' ? 'CONNECTED' : 'DEMO MODE'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">{intg.category} • {intg.endpoint}</div>
                    <p className="text-xs text-slate-600">{intg.notes}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SYSTEM SETTINGS (FULL SITE EDITOR FOR CEO) */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-[#0B132B] font-bold text-lg">
                <Edit3 className="w-5 h-5 text-cyan-600" /> System Settings & Full Website Editor
              </div>
              <p className="text-xs text-slate-600">
                Edit nama website, tagline, email CEO, visi, model bisnis, dan target produksi secara langsung.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-semibold">Nama Website</label>
                  <input
                    className="w-full mt-1 p-2.5 border rounded-lg"
                    value={db.siteConfig.siteName}
                    onChange={(e) => setDb({ ...db, siteConfig: { ...db.siteConfig, siteName: e.target.value } })}
                  />
                </div>
                <div>
                  <label className="font-semibold">Email CEO</label>
                  <input
                    className="w-full mt-1 p-2.5 border rounded-lg"
                    value={db.siteConfig.ceoEmail}
                    onChange={(e) => setDb({ ...db, siteConfig: { ...db.siteConfig, ceoEmail: e.target.value } })}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="font-semibold">Tagline</label>
                  <input
                    className="w-full mt-1 p-2.5 border rounded-lg"
                    value={db.siteConfig.tagline}
                    onChange={(e) => setDb({ ...db, siteConfig: { ...db.siteConfig, tagline: e.target.value } })}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="font-semibold">Visi Perusahaan</label>
                  <textarea
                    className="w-full mt-1 p-2.5 border rounded-lg"
                    rows={2}
                    value={db.siteConfig.vision}
                    onChange={(e) => setDb({ ...db, siteConfig: { ...db.siteConfig, vision: e.target.value } })}
                  />
                </div>
                <div>
                  <label className="font-semibold">Target Video Pendek / Bulan</label>
                  <input
                    type="number"
                    className="w-full mt-1 p-2.5 border rounded-lg"
                    value={db.siteConfig.monthlyTargetShortVideos}
                    onChange={(e) =>
                      setDb({ ...db, siteConfig: { ...db.siteConfig, monthlyTargetShortVideos: Number(e.target.value) } })
                    }
                  />
                </div>
                <div>
                  <label className="font-semibold">Anggaran Bulanan (USD)</label>
                  <input
                    type="number"
                    className="w-full mt-1 p-2.5 border rounded-lg"
                    value={db.siteConfig.monthlyBudgetUsd}
                    onChange={(e) =>
                      setDb({ ...db, siteConfig: { ...db.siteConfig, monthlyBudgetUsd: Number(e.target.value) } })
                    }
                  />
                </div>
              </div>
              <button
                onClick={() => saveDBPatch({ siteConfig: db.siteConfig }, 'Pengaturan website berhasil diperbarui!')}
                className="bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold"
              >
                Simpan Semua Pengaturan
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
