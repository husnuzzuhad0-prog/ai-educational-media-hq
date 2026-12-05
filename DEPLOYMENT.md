# Deployment Guide — AI EDUCATIONAL MEDIA HQ
1. **Frontend & API (Vercel)**: Connect your GitHub repository to Vercel, add environment variables from `.env.example`, and deploy.
2. **Database (Supabase)**: Run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor. Enable Row Level Security (RLS).
3. **Heavy Media Workers**: Run FFmpeg, ComfyUI, Piper TTS, and Ollama on a dedicated local/cloud worker node, not inside Vercel Serverless Functions.
4. **CEO Approval**: Ensure `NEXT_PUBLIC_CEO_EMAIL=husnuzzuhad0@gmail.com` is set.
