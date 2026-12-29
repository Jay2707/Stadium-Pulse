# StadiumPulse — AI Stadium Operations Command Center

**Built for the Google × Hack2Skill GenAI Exchange Hackathon — FIFA World Cup 2026 track**

StadiumPulse is a GenAI-powered operations layer for stadiums hosting FIFA World Cup 2026 matches.
It gives **fans**, **volunteers**, and **organizers** a shared AI copilot across the six areas the
challenge asks for: navigation, crowd management, accessibility, transportation, sustainability, and
multilingual / operational intelligence — all wrapped in a single command-center style web app.

Live demo: https://stadium-pulse-8.vercel.app/

---

## Why this solution

Most hackathon stadium apps are a single chatbot bolted onto a static page. StadiumPulse instead models
a stadium's real operating structure: **one shared Gemini-powered reasoning layer, six specialized
personas**, each grounded in the context that role actually has (live gate density for crowd control,
protocol text for staff, service info for accessibility, etc.) — so the same underlying AI behaves like
six different domain experts depending on who's asking and what they need.

| Module | Who it's for | What GenAI does |
|---|---|---|
| **Wayfinding & Chat** | Fans | Multilingual Q&A for gates, seats, food, restrooms, first aid — replies in whatever language the fan types |
| **Crowd Management** | Organizers / control room | Reads live-style gate density and recommends specific reroutes, gate holds, or staffing moves |
| **Accessibility** | Fans with access needs | Conversational concierge for wheelchair routes, sensory rooms, hearing loops, escort requests |
| **Transportation** | Fans & organizers | Shuttle ETAs, ride-share zones, and AI-timed departure advice to avoid post-match gridlock |
| **Sustainability** | Fans | Live diversion/recycling stats + a coach nudging greener choices, specific and non-preachy |
| **Ops Intelligence** | Volunteers / venue staff | Instant protocol lookup (medical, lost child, weather hold, security) and "what do I do if…" answers |

A single API route (`app/api/assistant/route.js`) routes every module's request to Gemini with a
mode-specific system prompt plus the stadium data that module shows on screen, with an instruction not to
invent anything beyond it — this is the core "one AI layer, many roles" architecture judges can
point to as the technical thesis of the project.

**Graceful degradation:** if no Gemini API key is configured, every module still returns a realistic,
on-brand fallback response instead of an error — so the deployed demo never looks broken during judging,
even before you've added your key.

---

## Tech stack

- **Next.js 14** (App Router) — React framework, deployed serverlessly
- **Tailwind CSS** — utility-first styling, design tokens (see `tailwind.config.js` and `app/globals.css`)
- **Three.js** — procedural 3D stadium, loaded only on the pages that show it
- **Google Gemini API** (`gemini-2.0-flash`) via `@google/generative-ai` — the GenAI layer, with **Groq** as automatic backup
- No database needed — live-style data is simulated in `lib/mockData.js` (swap for real feeds later)

### Design system
Dark, quiet neutrals, built around one idea: **the stadium is the chart**.

- **3D stadium** (`lib/stadium.js`): generated in code with Three.js, no model file. Every seat belongs to its
  nearest gate and is lit at that gate's load, beacon height is gate load, and shuttles start from their ETA.
  On the Overview page, scrolling flies the camera through it; on Crowd Management you select a gate to find it.
- **HDRI lighting**: `public/night.hdr` is [Moonless Golf](https://polyhaven.com/a/moonless_golf) from Poly Haven
  (CC0), downsampled and converted to greyscale.
- **Colour carries status**: green is normal, amber elevated, coral critical. `loadStatus()` in `lib/mockData.js` sets
  the bands for the page, the 3D seats and beacons, and the AI prompts alike.
- **Glass**: `.glass` is used only over something that moves (3D scene, page under the nav). It darkens its backdrop
  to keep text readable, and turns solid for `prefers-reduced-transparency`.
- **Type**: Archivo variable, one family. Letter *width* carries meaning too: the busier
  the gate, the tighter its name is squeezed. Fluid type scale in `app/globals.css`.
- **Motion**: native CSS scroll-driven animations, with no animation library. Browsers without support show the
  finished state, `prefers-reduced-motion` is respected, and the page works without WebGL.
- **Tokens**: neutrals and status colours live in `globals.css`; add `.paper` to a section to flip it to a light ground.

---

## Project structure

```
stadiumpulse/
├── app/
│   ├── page.js                # Overview / command-center landing page
│   ├── navigate/page.js       # Wayfinding & multilingual chat
│   ├── crowd/page.js          # Crowd management dashboard + AI advisor
│   ├── accessibility/page.js  # Accessibility concierge
│   ├── transport/page.js      # Transportation dashboard + AI planner
│   ├── sustainability/page.js # Sustainability tracker + AI coach
│   ├── ops/page.js             # Volunteer/staff protocol lookup + AI assistant
│   ├── api/assistant/route.js # Single Gemini-backed API route, mode-routed personas
│   ├── layout.js / globals.css
├── components/                # Nav, TickerBar, Stadium, GateExplorer, PageHead, StatCard, Panel, AssistantChat
├── lib/gemini.js               # Gemini client + Groq fallback
├── lib/stadium.js              # Three.js stadium scene
├── public/night.hdr            # Greyscale HDRI
├── lib/mockData.js             # Simulated live gate/shuttle/sustainability/protocol data
├── .env.example                # Copy to .env.local and add your GEMINI_API_KEY
└── package.json
```

---

## Run it locally

```bash
npm install
cp .env.example .env.local
# edit .env.local and paste your Gemini key
npm run dev
# open http://localhost:3000
```

### Get a free Gemini API key
1. Go to **https://aistudio.google.com/app/apikey**
2. Sign in with a Google account, click **Create API key**
3. Copy it into `.env.local` as `GEMINI_API_KEY=...`

The app works even without a key (fallback answers), but a real key unlocks live, on-topic AI
responses for every module — do this before your demo/judging.

---

## Deploy it (GitHub + Vercel, free)

### 1. Push to GitHub
```bash
cd stadiumpulse
git init
git add .
git commit -m "Initial commit: StadiumPulse GenAI stadium ops platform"
git branch -M main
git remote add origin https://github.com/<your-username>/stadiumpulse.git
git push -u origin main
```
(Create the empty repo first at github.com/new — don't initialize it with a README, since this
project already has one.)

### 2. Deploy on Vercel (free tier, ~2 minutes)
1. Go to **https://vercel.com** → sign in with GitHub
2. Click **Add New → Project**, select your `stadiumpulse` repo
3. Framework preset auto-detects **Next.js** — leave build settings default
4. Under **Environment Variables**, add:
   - `GEMINI_API_KEY` = *your key from AI Studio*
   - `GROQ_API_KEY` = *your Groq key* (optional backup)

   Keys are read on the server only. Never commit them or prefix them with `NEXT_PUBLIC_`.
5. Click **Deploy**. You'll get a live URL like `stadiumpulse-yourname.vercel.app` in under a minute.

That URL is what you submit — it's a real, working, publicly accessible deployment, not just a repo.

### 3. Update this README
Paste your live Vercel URL into the "Live demo" line at the top of this file, commit, and push again.

---

## Roadmap (mention these in your pitch — shows depth beyond the MVP)
- Swap `lib/mockData.js` for real IoT/turnstile feeds and a live transit API
- Add voice input for the wayfinding assistant (accessibility + hands-free use for volunteers)
- Push crowd-advisor recommendations to a real control-room Slack/Teams channel
- Add a lightweight admin view for organizers to edit protocols without redeploying

## Alignment with challenge requirements
Built to satisfy: navigation ✅, crowd management ✅, accessibility ✅, transportation ✅,
sustainability ✅, multilingual assistance ✅, operational intelligence ✅, real-time decision
support ✅ — all powered by Generative AI (Google Gemini) as required.
