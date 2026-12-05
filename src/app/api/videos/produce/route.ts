import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { readDB, writeDB, appendLog } from '@/lib/db';

function buildThreeMinuteKidsVideoHtml(
  title: string,
  division: string,
  format: string,
  lyrics: string[],
  learningObjective: string
) {
  const isVertical = format === '9:16';
  const width = isVertical ? 405 : 720;
  const height = isVertical ? 720 : 405;
  const lyricsJson = JSON.stringify(lyrics);

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} (3 Menit - Bebas Hak Cipta) - AI EDUCATIONAL MEDIA HQ</title>
  <style>
    body { margin: 0; background: #020617; color: #f8fafc; font-family: system-ui, -apple-system, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; padding: 16px; }
    .player-wrap { position: relative; border-radius: 18px; overflow: hidden; box-shadow: 0 20px 50px rgba(6, 182, 212, 0.25); border: 2px solid #1e293b; }
    canvas { display: block; background: #0f172a; }
    .controls { margin-top: 16px; display: flex; gap: 12px; align-items: center; flex-wrap: wrap; justify-content: center; }
    button { background: #06b6d4; color: #020617; border: none; padding: 10px 20px; border-radius: 10px; font-weight: 700; cursor: pointer; }
    button:hover { background: #22d3ee; }
    .meta { max-width: 720px; margin-top: 12px; font-size: 13px; color: #94a3b8; text-align: center; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="player-wrap">
    <canvas id="stage" width="${width}" height="${height}"></canvas>
  </div>
  <div class="controls">
    <button onclick="startPlayback()">▶ Putar Video Lagu Anak (3:00)</button>
    <button onclick="stopPlayback()" style="background:#334155;color:#fff;">⏹ Stop</button>
    <span id="timer" style="font-weight:700;color:#22d3ee;">00:00 / 03:00</span>
  </div>
  <div class="meta">
    <strong>${title}</strong> • Divisi: ${division} • Format: ${format} • <strong>100% Orisinal & Bebas Hak Cipta</strong><br/>
    Tujuan Pembelajaran: ${learningObjective}
  </div>
  <script>
    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    const lyrics = ${lyricsJson};
    const TOTAL_SECONDS = 180;
    let frame = 0;
    let playing = false;
    let animId = null;
    let lastSpokenIdx = -1;

    function drawFrame() {
      const elapsedSec = Math.min(TOTAL_SECONDS, Math.floor(frame / 30));
      const lyricIdx = Math.min(lyrics.length - 1, Math.floor((elapsedSec / TOTAL_SECONDS) * lyrics.length));

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.5, '#0c4a6e');
      grad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Cheerful floating bubbles
      for (let i = 0; i < 20; i++) {
        const x = (i * 89 + frame * 1.1) % canvas.width;
        const y = (i * 61 + Math.sin(frame * 0.04 + i) * 25) % canvas.height;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(34, 211, 238, 0.25)' : 'rgba(250, 204, 21, 0.25)';
        ctx.beginPath();
        ctx.arc(x, y, 5 + (i % 4), 0, Math.PI * 2);
        ctx.fill();
      }

      // Bobi si Robot Mascot
      const cx = canvas.width / 2;
      const cy = canvas.height / 2 - 20 + Math.sin(frame * 0.1) * 12;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(cx - 50, cy - 50, 100, 90, 22);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(cx - 36, cy - 34, 72, 38, 12);
      ctx.fill();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(cx - 16, cy - 15, 7, 0, Math.PI * 2);
      ctx.arc(cx + 16, cy - 15, 7, 0, Math.PI * 2);
      ctx.fill();

      // Header
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 14px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('${division} • LAGU ANAK INDONESIA', cx, 36);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px system-ui';
      ctx.fillText('${title.replace(/'/g, "\\'")}', cx, 66);

      // Subtitle / Lyric Bar
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(16, canvas.height - 96, canvas.width - 32, 72);
      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 14px system-ui';
      ctx.fillText(lyrics[lyricIdx] || '', cx, canvas.height - 56);

      if (playing) {
        if (lyricIdx !== lastSpokenIdx && 'speechSynthesis' in window) {
          lastSpokenIdx = lyricIdx;
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(lyrics[lyricIdx]);
          u.lang = 'id-ID';
          u.rate = 0.95;
          window.speechSynthesis.speak(u);
        }
        frame++;
        const m = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
        const s = String(elapsedSec % 60).padStart(2, '0');
        document.getElementById('timer').textContent = m + ':' + s + ' / 03:00';
        if (elapsedSec < TOTAL_SECONDS) {
          animId = requestAnimationFrame(drawFrame);
        } else {
          playing = false;
        }
      }
    }

    function startPlayback() {
      if (animId) cancelAnimationFrame(animId);
      frame = 0;
      lastSpokenIdx = -1;
      playing = true;
      drawFrame();
    }

    function stopPlayback() {
      playing = false;
      if (animId) cancelAnimationFrame(animId);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    }

    drawFrame();
  </script>
</body>
</html>`;
}

const DEFAULT_LYRICS: Record<string, string[]> = {
  'proj-1': [
    'Halo teman-teman! Aku Bobi si Robot Pintar!',
    'Ayo bernyanyi mengenal huruf A sampai Z bersama!',
    'A untuk Apel merah yang manis dan segar!',
    'B untuk Bola bundar yang kita tendang ceria!',
    'C untuk Ceri kecil berwarna merah menyala!',
    'Belajar huruf itu mudah dan menyenangkan!',
  ],
  'proj-2': [
    'Selamat datang di misi luar angkasa bersama Bobi!',
    'Ada delapan planet mengelilingi Matahari!',
    'Merkurius yang paling dekat, Venus yang paling terang!',
    'Bumi tempat tinggal kita yang indah dan biru!',
    'Mars si planet merah, Jupiter yang paling besar!',
    'Saturnus punya cincin indah, Uranus dan Neptunus yang jauh!',
  ],
  'proj-3': [
    'Ayo berhitung satu sampai sepuluh bersama Bobi!',
    'Satu apel merah, dua jeruk manis, tiga pisang kuning!',
    'Empat stroberi segar, lima semangka besar!',
    'Enam anggur ungu, tujuh mangga harum!',
    'Delapan nanas, sembilan melon, sepuluh pepaya!',
    'Hebat! Kamu sudah pintar berhitung satu sampai sepuluh!',
  ],
};

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const db = readDB();
    const outDir = path.join(process.cwd(), 'output', 'videos');
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }

    const targetProjects = body.projectId
      ? db.projects.filter((p) => p.id === body.projectId)
      : db.projects.slice(0, 3);

    const generatedFiles: string[] = [];

    for (const proj of targetProjects) {
      const safeName = proj.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const fileName = `${proj.id}-${safeName}-3min.html`;
      const fullPath = path.join(outDir, fileName);
      const lyrics = DEFAULT_LYRICS[proj.id] || [proj.scriptBody];
      const html = buildThreeMinuteKidsVideoHtml(
        proj.title,
        proj.division,
        proj.format,
        lyrics,
        proj.learningObjective
      );
      fs.writeFileSync(fullPath, html, 'utf-8');
      proj.outputVideoPath = `output/videos/${fileName}`;
      generatedFiles.push(proj.outputVideoPath);
    }

    writeDB(db);
    appendLog('VIDEO PRODUCER', `Generated ${generatedFiles.length} 3-minute copyright-free Indonesian kids videos.`);
    return NextResponse.json({
      ok: true,
      message: `${generatedFiles.length} produk video 3 menit (Bahasa Indonesia, bebas hak cipta) berhasil disimpan ke output/videos/.`,
      files: generatedFiles,
    });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}
