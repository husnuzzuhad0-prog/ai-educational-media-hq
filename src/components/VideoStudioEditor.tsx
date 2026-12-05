'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ContentProject } from '@/lib/types';
import { Play, Square, Save, Volume2, Palette, Type, Layers, Sparkles } from 'lucide-react';

interface VideoStudioEditorProps {
  projects: ContentProject[];
  onSaveProject: (updated: ContentProject) => Promise<void>;
  onRenderVideo: (projectId: string) => Promise<void>;
}

export default function VideoStudioEditor({ projects, onSaveProject, onRenderVideo }: VideoStudioEditorProps) {
  const [selectedId, setSelectedId] = useState<string>(projects[0]?.id || '');
  const selected = projects.find((p) => p.id === selectedId) || projects[0];

  // Canva-style visual properties
  const [title, setTitle] = useState(selected?.title || '');
  const [scriptBody, setScriptBody] = useState(selected?.scriptBody || '');
  const [bgTop, setBgTop] = useState('#0f172a');
  const [bgBottom, setBgBottom] = useState('#0c4a6e');
  const [textColor, setTextColor] = useState('#ffffff');
  const [accentColor, setAccentColor] = useState('#22d3ee');
  const [fontSize, setFontSize] = useState(18);
  const [showMascot, setShowMascot] = useState(true);
  const [format, setFormat] = useState<'9:16' | '16:9'>(selected?.format || '9:16');

  // CEO Voice & Audio properties
  const [voiceLang, setVoiceLang] = useState('id-ID');
  const [voiceRate, setVoiceRate] = useState(1.0);
  const [voicePitch, setVoicePitch] = useState(1.1);
  const [musicEnabled, setMusicEnabled] = useState(true);

  // Player state
  const [playing, setPlaying] = useState(false);
  const [saving, setSaving] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);
  const frameRef = useRef(0);

  useEffect(() => {
    if (selected) {
      setTitle(selected.title);
      setScriptBody(selected.scriptBody);
      setFormat(selected.format);
    }
  }, [selectedId, selected]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const f = frameRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, bgTop);
      grad.addColorStop(1, bgBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Animated particles
      for (let i = 0; i < 14; i++) {
        const x = (i * 83 + f * 1.1) % canvas.width;
        const y = (i * 59 + Math.sin(f * 0.04 + i) * 18) % canvas.height;
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (showMascot) {
        const cx = canvas.width / 2;
        const cy = canvas.height / 2 - 15 + (playing ? Math.sin(f * 0.1) * 10 : 0);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(cx - 42, cy - 42, 84, 74, 18);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(cx - 30, cy - 28, 60, 32, 10);
        ctx.fill();
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(cx - 13, cy - 12, 6, 0, Math.PI * 2);
        ctx.arc(cx + 13, cy - 12, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = accentColor;
      ctx.font = 'bold 12px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(selected?.division || 'KIDS EDUCATION', canvas.width / 2, 28);

      ctx.fillStyle = textColor;
      ctx.font = `bold ${fontSize}px system-ui`;
      ctx.fillText(title.slice(0, 36), canvas.width / 2, 56);

      ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
      ctx.fillRect(14, canvas.height - 74, canvas.width - 28, 56);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '12px system-ui';
      ctx.fillText(scriptBody.slice(0, 52), canvas.width / 2, canvas.height - 42);

      if (playing) {
        frameRef.current += 1;
        animRef.current = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [bgTop, bgBottom, textColor, accentColor, fontSize, showMascot, title, scriptBody, playing, format, selected]);

  const handlePlay = () => {
    setPlaying(true);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(scriptBody);
      u.lang = voiceLang;
      u.rate = voiceRate;
      u.pitch = voicePitch;
      window.speechSynthesis.speak(u);
    }
  };

  const handleStop = () => {
    setPlaying(false);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const handleSaveAndRender = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await onSaveProject({ ...selected, title, scriptBody, format });
      await onRenderVideo(selected.id);
    } finally {
      setSaving(false);
    }
  };

  if (!selected) return null;

  const canvasW = format === '9:16' ? 270 : 480;
  const canvasH = format === '9:16' ? 480 : 270;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-[#0B132B] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-600" />
            Canva-Style Video Product &amp; CEO Voice Studio
          </h2>
          <p className="text-xs text-slate-500">
            Putar video produk langsung di website, edit desain visual seperti Canva, dan atur suara narasi CEO.
          </p>
        </div>
        <select
          value={selectedId}
          onChange={(e) => {
            handleStop();
            setSelectedId(e.target.value);
          }}
          className="text-xs font-semibold bg-slate-100 border border-slate-300 rounded-lg px-3 py-2"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title} ({p.format})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Canva Visual & Voice Controls */}
        <div className="lg:col-span-6 space-y-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="font-bold text-[#0B132B] flex items-center gap-1.5">
              <Type className="w-4 h-4 text-cyan-600" /> Teks &amp; Rasio Layar
            </div>
            <div>
              <label className="font-semibold text-slate-700">Judul Video</label>
              <input
                className="w-full mt-1 p-2 border rounded-lg bg-white"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Naskah / Subtitle</label>
              <textarea
                rows={2}
                className="w-full mt-1 p-2 border rounded-lg bg-white"
                value={scriptBody}
                onChange={(e) => setScriptBody(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700">Format Rasio</label>
                <select
                  className="w-full mt-1 p-2 border rounded-lg bg-white"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as '9:16' | '16:9')}
                >
                  <option value="9:16">9:16 (Shorts/TikTok/Reels)</option>
                  <option value="16:9">16:9 (YouTube Regular)</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700">Ukuran Font ({fontSize}px)</label>
                <input
                  type="range"
                  min={12}
                  max={28}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-full mt-2"
                />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="font-bold text-[#0B132B] flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-cyan-600" /> Warna &amp; Elemen Canva
            </div>
            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className="block text-[11px] text-slate-600">Bg Atas</label>
                <input type="color" value={bgTop} onChange={(e) => setBgTop(e.target.value)} className="w-full h-8 rounded cursor-pointer" />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600">Bg Bawah</label>
                <input type="color" value={bgBottom} onChange={(e) => setBgBottom(e.target.value)} className="w-full h-8 rounded cursor-pointer" />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600">Teks</label>
                <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-full h-8 rounded cursor-pointer" />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600">Aksen</label>
                <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-full h-8 rounded cursor-pointer" />
              </div>
            </div>
            <label className="flex items-center gap-2 font-semibold text-slate-700 pt-1">
              <input type="checkbox" checked={showMascot} onChange={(e) => setShowMascot(e.target.checked)} />
              <Layers className="w-3.5 h-3.5" /> Tampilkan Karakter Maskot (Bobi si Robot)
            </label>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="font-bold text-[#0B132B] flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-cyan-600" /> CEO Voice &amp; Audio Editor
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="font-semibold text-slate-700">Bahasa Suara</label>
                <select
                  className="w-full mt-1 p-2 border rounded-lg bg-white"
                  value={voiceLang}
                  onChange={(e) => setVoiceLang(e.target.value)}
                >
                  <option value="id-ID">Indonesia (id-ID)</option>
                  <option value="en-US">English (en-US)</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700">Kecepatan ({voiceRate}x)</label>
                <input
                  type="range"
                  min={0.6}
                  max={1.6}
                  step={0.1}
                  value={voiceRate}
                  onChange={(e) => setVoiceRate(Number(e.target.value))}
                  className="w-full mt-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Nada / Pitch ({voicePitch})</label>
                <input
                  type="range"
                  min={0.6}
                  max={1.8}
                  step={0.1}
                  value={voicePitch}
                  onChange={(e) => setVoicePitch(Number(e.target.value))}
                  className="w-full mt-2"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 font-semibold text-slate-700">
              <input type="checkbox" checked={musicEnabled} onChange={(e) => setMusicEnabled(e.target.checked)} />
              Aktifkan Musik Latar Bebas Hak Cipta
            </label>
          </div>
        </div>

        {/* Right: Live Video Player */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center bg-slate-950 rounded-2xl p-6 border border-slate-800">
          <canvas
            ref={canvasRef}
            width={canvasW}
            height={canvasH}
            className="rounded-xl shadow-2xl border border-slate-700 max-w-full h-auto"
          />
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={handlePlay}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5"
            >
              <Play className="w-4 h-4" /> Putar &amp; Tes Suara
            </button>
            <button
              onClick={handleStop}
              className="bg-slate-700 hover:bg-slate-600 text-white font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5"
            >
              <Square className="w-4 h-4" /> Stop
            </button>
            <button
              onClick={handleSaveAndRender}
              disabled={saving}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> {saving ? 'Menyimpan...' : 'Simpan & Render Video'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
