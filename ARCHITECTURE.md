# Architecture & Operations — AI EDUCATIONAL MEDIA HQ
- **Governance**: Human CEO -> AI Board of Directors -> AI General Manager -> Departments -> 18 AI Agents.
- **API Endpoints**:
  - `GET/PATCH /api/hq`: Full database read/write.
  - `POST /api/gm/command`: General Manager AI Orchestration Engine.
  - `POST /api/videos/produce`: Generates 3-minute Indonesian copyright-free educational videos to `output/videos/`.
  - `POST /api/emergency`: CEO Emergency Controls (Pause, Resume, Stop Production, Disable Publishing, Shutdown) with audit logging.
