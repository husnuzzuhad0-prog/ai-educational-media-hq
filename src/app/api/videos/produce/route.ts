import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { readDB, writeDB } from '@/lib/db';

function buildPlayableVideoHtml(title: string, division: string, format: string, scriptBody: string, learningObjective: string) {
  const isVertical = format === '9:16';
  const width = isVertical ? 405 : 720;
  const height = isVertical ? 720 : 405;

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} - AI EDUCATIONAL MEDIA HQ</title>
  <style>
    body { margin: 0; background: #020617; color: #f8fafc; font-family: system-ui, -apple-system, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; }
    .player-wrap { position: relative; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 50px rgba(6, 182, 212, 0.25); border: 1px solid #1e293b; }
    canvas { display: block; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); }
    .controls { margin-top: 16px; display: flex; gap: 12px; align-items: center; }
    button { background: #06b6d4; color: #020617; border: none; padding: 10px 20px; border-radius: 8px; font-weight: 700; cursor: pointer; }
    button:hover { background: #22d3ee; }
    .meta { max-width: 720px; margin-top: 12px; font-size: 13px; color: #94a3b8; text-align: center; }
  </style>
</head>
<body>
  <div class="player-wrap">
    <canvas id="stage" width="${width}" height="${height}"></canvas>
  </div>
  <div class="controls">
    <button onclick="startPlayback()">▶ Putar Video Edukasi</button>
    <span id="timer">00:00 / 00:15</span>
  </div>
  <div class="meta">
    <strong>${title}</strong> • Divisi: ${division} • Format: ${format}<br/>
    Tujuan Pembelajaran: ${learningObjective}
  </div>
  <script>
    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    let frame = 0;
    let playing = false;
    let animId = null;

    function drawFrame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Animated stars/particles
      for (let i = 0; i < 18; i++) {
        const x = (i * 97 + frame * 1.2) % canvas.width;
        const y = (i * 53 + Math.sin(frame * 0.03 + i) * 20) % canvas.height;
        ctx.fillStyle = 'rgba(34, 211, 238, 0.35)';
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bobi Robot Mascot
      const cx = canvas.width / 2;
      const cy = canvas.height / 2 - 20 + Math.sin(frame * 0.08) * 10;
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.roundRect(cx - 45, cy - 45, 90, 80, 18);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(cx - 32, cy - 30, 64, 34, 10);
      ctx.fill();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(cx - 14, cy - 13, 6, 0, Math.PI * 2);
      ctx.arc(cx + 14, cy - 13, 6, 0, Math.PI * 2);
      ctx.fill();

      // Title & Subtitle
      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 14px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('${division}', cx, 36);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px system-ui';
      ctx.fillText('${title.replace(/'/g, "\\'")}', cx, 68);

      // Subtitle box
      ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
      ctx.fillRect(20, canvas.height - 90, canvas.width - 40, 64);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '14px system-ui';
      ctx.fillText('${scriptBody.slice(0, 68).replace(/'/g, "\\'")}', cx, canvas.height - 54);

      if (playing) {
        frame++;
        const sec = Math.min(15, Math.floor(frame / 30));
        document.getElementById('timer').textContent = '00:' + String(sec).padStart(2, '0') + ' / 00:15';
        if (sec < 15) {
          animId = requestAnimationFrame(drawFrame);
        } else {
          playing = false;
        }
      }
    }

    function startPlayback() {
      if (animId) cancelAnimationFrame(animId);
      frame = 0;
      playing = true;
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance('${scriptBody.replace(/'/g, "\\'")}');
        utter.lang = 'id-ID';
        window.speechSynthesis.speak(utter);
      }
      drawFrame();
    }

    drawFrame();
  </script>
</body>
</html>`;
}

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
      const fileName = `${proj.id}-${safeName}.html`;
      const fullPath = path.join(outDir, fileName);
      const html = buildPlayableVideoHtml(
        proj.title,
        proj.division,
        proj.format,
        proj.scriptBody,
        proj.learningObjective
      );
      fs.writeFileSync(fullPath, html, 'utf-8');
      proj.outputVideoPath = `output/videos/${fileName}`;
      generatedFiles.push(proj.outputVideoPath);
    }

    writeDB(db);
    return NextResponse.json({
      ok: true,
      message: `${generatedFiles.length} produk video berhasil diproduksi dan disimpan ke folder lokal output/videos/.`,
      files: generatedFiles,
    });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}
