<p align="center">
  <img src="./src/public/brand-kit/learning-partner-logo-kit/header.svg" alt="Learning Partner: Grounded AI Study Workspace" width="100%">
</p>

<p align="center">
  <a href="https://learningpartner-os.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-7C3AED?style=for-the-badge" alt="Live Demo"></a>
  <img src="https://img.shields.io/badge/Next.js_16-1E1033?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React_19-1E1033?style=for-the-badge&logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/Neon_Postgres-1E1033?style=for-the-badge&logo=postgresql&logoColor=white" alt="Neon Postgres">
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#tech">Tech Stack</a> •
  <a href="#env">Setup</a> •
  <a href="#testing">Testing</a> •
  <a href="#deploy">Deploy</a> •
  <a href="#progress">Progress</a> •
  <a href="#pages">Website Pages</a>
</p>

---

<a id="features"></a>
## 🚀 Key Features

### 1. 🎯 Answers Only From Your Sources

| Feature | What it does |
| :--- | :--- |
| **Many file types** | Upload lecture slides, research papers, notes and web links (`.pdf`, `.docx`, `.txt`, `.md`, live web URLs). |
| **SSRF protection** | Every URL is checked first. Internal, local and cloud metadata IP ranges are blocked (`127.0.0.1`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.169.254`). |
| **Clickable citations** | Every factual statement has bracketed citations (`[1]`, `[2]`) that link to the exact part of your source. |
| **Honest "not found"** | If your sources don't answer a question, the AI says: *"I could not find information about that in the provided sources."* |

### 2. 🔌 "Connect your AI" (Phase 5)

#### ⭐ Option 1: Use Gemini Key (Recommended)

- A 3-step guided setup with a direct link to Google AI Studio.
- One key runs everything: grounded chat, vector search, structured outputs (quizzes and flashcards) and Gemini TTS audio overviews.
- Rate limits are handled in a friendly way, with guidance on retrying (exponential backoff).

> [!WARNING]
> **Privacy notice (shown in mustard yellow in the app):** On Google's free tier, human reviewers may read your prompt data to improve Google products, under [Google's terms](https://ai.google.dev/gemini-api/terms). For sensitive documents, use a paid-tier key.

#### 💬 Option 2: Connect with ChatGPT (use your plan)

- Secure sign-in using OAuth: Authorization Code + PKCE (RFC 7636), with the `chatgpt.tokens.use.direct` scope.
- ChatGPT Plus and Pro subscribers can use their existing plan allowance, with no need to buy API credits.
- Errors are explained automatically:
  - **HTTP 429** (usage limit) → `capped_or_exhausted`, with a direct link to ChatGPT settings.
  - **HTTP 403** → `not_eligible`.
- You can turn on automatic fallback to a Gemini key for when your plan allowance runs out.

#### 🧰 Want to use another platform?

- **Claude** with an Anthropic API key (Claude Pro/Max subscriptions can't be used in third-party apps, and the app says so).
- **OpenAI** API key.
- **OpenRouter**, with an API key or 1-click OAuth (PKCE).
- **Groq** key.

#### 🖥️ OmniRoute and self-hosted gateways

| Mode | How it works |
| :--- | :--- |
| **Server Mode** | Connects through a public HTTPS tunnel with full SSRF protection: DNS resolution, blocking of RFC 1918 and cloud metadata subnets, redirect re-checks, a 15s timeout and a 5MB limit. |
| **Browser Mode** | For local machines (`http://localhost:20128/v1`). Gateway keys stay only in your browser's **IndexedDB** and are never sent to our servers. |

### 3. ⚙️ Configuring Models (Phase 8)

- **Fetch all models:** Open **Configure models** from the model dropdown in the input bar (or from AI Connections in Settings). It lists every model a connection offers across OpenRouter, Google Gemini, Anthropic, OpenAI, Groq, ChatGPT Plan, OmniRoute and custom OpenAI-compatible endpoints.
- **Free and paid filtering:** With a free key, paid models stay hidden unless you turn on `Show paid models (not usable with this key)`. Paid keys show both, with Free and Paid badges.
- **Fast model manager:** Search by model ID or name. Filter by purpose (`Chat`, `Embeddings`, `Voice (TTS)`, `Transcription`, `Other`), tier, verification status or capabilities. Select many at once, or shift-click to select a range.
- **Optional testing with limits:** Use `Test` for one model or `Test selected` for up to 10. Tests run a few at a time and pause if rate limits (429) keep happening. Bulk testing is off for OpenRouter and ChatGPT plan connections.
- **Safe refresh:** Fetching again updates model details and marks removed models as `No longer listed`. Your selections, pins and recent test results are kept.
- **Smart pickers:** The `speech_tts`, `embedding` and `chat` models you select appear in the Voice dialog's TTS picker, the Embeddings setting (with a re-indexing note) and the Background model picker.

### 4. 🍪 Privacy-First Cookies and Consent

- **No third-party trackers:** No ad pixels or invasive behaviour tracking.
- **Global Privacy Control (GPC):** If your browser sends `Sec-GPC` / `navigator.globalPrivacyControl`, all non-essential cookies are off by default.
- **Preference center:** Switch each cookie category on or off, see the live cookie list at `/cookies`, and use one click to **Delete all non-essential cookies now**.

### 5. 🎨 Studio: 7 Study Tools

| # | Tool | What you get |
| :-: | :--- | :--- |
| 1 | **Quiz** | Multiple-choice and concept quizzes with instant explanations, a final score and **Retry Missed Questions**. |
| 2 | **Flashcards** | 3D flip cards with keyboard shortcuts (`Space` to flip, `Arrow` keys to move), "Know It" / "Still Learning" tracking and shuffle. |
| 3 | **Study Guide** | A clean serif document with a sticky table of contents, key concepts, glossary, review questions and next steps. |
| 4 | **Summary (Briefing Doc)** | A one-paragraph overview, key points and detailed sections with citations. |
| 5 | **Mind Map** | A zoomable, collapsible concept tree. Click to preview the source text. |
| 6 | **Report** | Polished formal reports with citations, in your choice of style (Briefing, Essay, Blog Post, Custom). |
| 7 | **Voice Overview** | A podcast-style talk between two co-hosts (Alex and Jordan), or a solo narration. Includes a live transcript, speed control (0.75x–2x), skip ±15s and a floating mini-player. |

**Voice providers:** Google Gemini TTS (`gemini-3.8-flash-tts` voices), OpenAI TTS (`tts-1` voices) and a free **Basic Voice** fallback that uses your browser's Web Speech API.

### 6. 🗂️ Settings and Your Data

- **5 tabs:** Profile, Custom Instructions (with quick-fill presets), API Keys (with a separate voice provider choice), Appearance (Dark / Light / System) and Data & Privacy.
- **Export your data:** One click on **Export All My Data** downloads a full JSON backup of your notebooks, sources, notes and studio outputs.
- **Delete your account:** Type `delete my account` to confirm. Your data is then permanently removed from Neon Postgres.

### 7. 💡 Three Chat Modes (Phase 6)

<details open>
<summary><b>💬 Chat Mode: simple conversation</b></summary>

<br>

- A clean, minimal layout inspired by Claude, with soft user bubbles and readable serif text for replies.
- Natural answers based only on the notebook's enabled sources, with citations.
- Anything from outside your sources is clearly marked `[Not from your sources]`.
- An empty chat suggests prompts based on your sources, and conversations are titled automatically.

</details>

<details>
<summary><b>🧠 Learning Mode: focus and understand</b></summary>

<br>

- A single-column, distraction-free view. The Context and Studio sidebars slide away (Framer Motion).
- A study toolbar with the current topic, **Save to Notes** and **Exit Focus**.
- Upload images (PNG, JPEG, WebP) with the `+` button, drag-and-drop or paste.
- A full-screen zoom view for homework, diagrams and textbook pages.
- Image features are turned off (`<CapabilityGate>`) for models that can't read images.
- A patient, Socratic tutor: step-by-step explanations, hints before answers and checks that you understood.
- Quick buttons under replies: **Explain simpler**, **Go deeper**, **Give an example** and **Test me** (3 short questions in the chat).

</details>

<details>
<summary><b>📝 Quiz Mode: live scoring</b></summary>

<br>

- This mode only makes interactive quizzes. If you ask for something else, it kindly suggests switching modes.
- **Setup:** Choose the number of questions (5, 10, 15, 20), difficulty, question types and a countdown timer.
- **Play:** Full-width cards with a slim progress bar, streak counter, live score and A–D badges. Use the keyboard: `A`–`D` or `1`–`4` to choose, `Enter` to confirm or move on.
- **Feedback:** Instant green or red results, with an explanation you can open and source citations.
- **Results:** An animated score ring, time taken, accuracy, best streak, topic breakdown and **Retry Missed Questions**. Weak topics are saved to the notebook's memory.

</details>

### 8. 🔗 Shared Notebook Memory (Phase 6)

**One memory per notebook**, shared by Chat, Learning and Quiz modes. It saves these kinds of items:

`goal` · `preference` · `knowledge_level` · `misconception` · `weak_topic` · `strong_topic` · `decision` · `fact`

**How memory is built**

- It's extracted and summarized in the background, using the cheapest suitable connected model (such as Gemini Flash or Groq).
- Duplicates are removed, conflicts are resolved and the summary stays under 1,500 tokens.

**What the AI reads first** (`assembleContext`)

| Priority | Content |
| :-: | :--- |
| P1 | Grounding rules |
| P2 | Your custom instructions |
| P3 | Notebook instructions |
| P4 | Memory summary and pinned items |
| P5 | Source chunks |
| P6 | Past conversation snippets |
| P7 | Recent messages |

When space runs short, trimming starts from the bottom, so safety rules, your instructions and memory are never cut during long study sessions.

**Manage your memory**

- A **Notebook Memory** card on the notebook home page, with filters, pinned items and a live summary.
- Pin, edit or delete items, **Clear All Memory**, or export as Markdown.
- A **Forget this** button on AI messages removes that conversation's effect on memory.

---

<a id="tech"></a>
## 🛠️ Tech Stack

| Area | Tools |
| :--- | :--- |
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router, Server Actions, React 19) |
| **Database** | [Neon](https://neon.tech/) Serverless Postgres with pgvector and full-text search (`tsvector`) |
| **ORM** | [Drizzle ORM](https://orm.drizzle.team/) |
| **Auth** | Neon Auth with session cookies, 6-digit email OTP verification and password reset |
| **AI SDK** | [Vercel AI SDK](https://sdk.vercel.ai/) (`ai`, `@ai-sdk/google`, `@ai-sdk/openai`, `@ai-sdk/anthropic`, `@ai-sdk/groq`) |
| **Styling** | Tailwind CSS, Claude Warm Charcoal dark theme (`#191919`, `#1f1f1f`), Framer Motion, GSAP ScrollTrigger |
| **Storage** | `@vercel/blob`, with local disk storage as a fallback |

---

<a id="env"></a>
## ⚙️ Environment Variables

Create a `.env.local` file in the root folder:

```env
# Database Connection (Neon Serverless Postgres)
DATABASE_URL=postgresql://user:password@ep-example.us-east-2.aws.neon.tech/neondb?sslmode=require

# Encryption Key for BYOK (Must be a 32-byte secret string or 64-char hex)
ENCRYPTION_KEY=your-32-character-secret-key-goes-here!

# Better Auth / Session Secret
BETTER_AUTH_SECRET=your-random-32-character-auth-secret
BETTER_AUTH_URL=http://localhost:3000

# Optional: Default Google Gemini Key for keyless fallback
GOOGLE_GENERATIVE_AI_API_KEY=AIzaSy...

# Optional: Vercel Blob Read/Write Token for cloud storage
BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
```

---

<a id="testing"></a>
## 🧪 Testing

Run the tests for the most important features:

```bash
npm test
```

This checks **80 tests across 27 suites**:

- AES-256-GCM encryption, decryption and tamper detection
- SSRF protection against private and metadata IP ranges
- Reading citation chips (`[1]`, `[2]`)
- The JSON format of multi-speaker voice scripts
- Sliding window rate limiting
- The Phase 8 model catalog: normalizing model lists (OpenRouter `0`/`-1` router pricing and modalities, Gemini, Anthropic, OpenAI, Groq, OpenAI-compatible, ChatGPT plan), key-tier detection, free vs. paid filtering, safe refetch merge, test result classification, pausing on 429 and showing only selected models in the dropdown

---

<a id="deploy"></a>
## 🚢 Deploy to Vercel + Neon

**Step 1: Create a Neon database**

Create a project at [Neon](https://neon.tech), then copy the connection string into `DATABASE_URL`.

**Step 2: Set up the tables**

Run the first migrations to create `notebooks`, `sources`, `source_chunks`, `notes`, `api_keys`, `conversations`, `messages` and `outputs`:

```bash
node --env-file=.env.local scripts/migrate-outputs.mjs
```

**Step 3: Deploy on Vercel**

1. Push the repository to GitHub.
2. Import the project into [Vercel](https://vercel.com).
3. In **Project Settings → Environment Variables**, add:
   - `DATABASE_URL`
   - `ENCRYPTION_KEY`
   - `BETTER_AUTH_SECRET`
   - `BETTER_AUTH_URL` (your live domain: `https://your-domain.vercel.app`)
   - `BLOB_READ_WRITE_TOKEN` (create a Vercel Blob store in the Storage tab)
4. Deploy! 🎉

---

<a id="progress"></a>
## 📋 Progress: Phase 1–4

- [x] **Phase 1:** Design system (Claude warm charcoal `#191919`, Geist font, semantic colors, Lenis smooth scroll).
- [x] **Phase 2:** Notebooks, uploading many source types (PDF, DOCX, TXT, MD, URL), chunking, full-text `tsvector` search and vector embeddings.
- [x] **Phase 3:** BYOK key manager (AES-256-GCM), model switcher that disables unsupported features, grounded chat with citations, and Chat/Learn/Quiz modes.
- [x] **Phase 4:**
  - [x] `outputs` database table with Neon index migrations.
  - [x] The seven Studio tools: Quiz, Flashcards, Study Guide, Summary, Mind Map, Report, Voice.
  - [x] A viewer for each type, with copy, export and "Listen".
  - [x] Voice Overview (2-host podcast and solo narration) with Gemini TTS, OpenAI TTS and Web Speech API fallback.
  - [x] Floating mini-player with seek bar, speed control, skip ±15s and live interactive transcript.
  - [x] 5 Settings tabs: Profile, Custom Instructions (with presets), API Keys (with voice provider choice), Appearance, Data & Privacy.
  - [x] Landing page with GSAP ScrollTrigger pinned storytelling, BYOK highlight and FAQ accordion.
  - [x] Responsive 3-panel workspace (drawers on tablet, bottom tabs on mobile).
  - [x] Security audit: SSRF protection, rate limiting, access-controlled storage URLs, per-user limits.
  - [x] All critical path tests passing.

---

<a id="pages"></a>
## 🌐 Phase 7: Website Pages and Docs

Public marketing, help, legal and support pages, with polished typography, Lenis smooth scrolling, GSAP ScrollTrigger and strictly factual content.

| Page | What's on it |
| :--- | :--- |
| **About** (`/about`) | Mission, the student problem, how the design differs, who it's for, the maintainer's background and `Organization` JSON-LD. |
| **Features** (`/features`) | A scrolling tour with small real UI components: source formats, citations, the 3 modes, the 7 Studio tools, shared memory and feature disabling by model. |
| **How It Works** (`/how-it-works`) | A 3-step GSAP story (Add sources → Ask/Learn/Quiz → Study in Studio), plus a plain, honest "Under the Hood" note on how search works. |
| **Connect Your AI** (`/connect-ai`) | Step-by-step setup for Google Gemini Free Tier, ChatGPT Plus/Pro OAuth, Anthropic Claude, OpenAI, Groq, OpenRouter and custom endpoints (Server vs. Browser Mode). |
| **Pricing** (`/pricing`) | $0 for the software, a table of provider costs and rate limits explained. No fake plans or payment forms. |
| **FAQ** (`/faq`) | Searchable accordion (Framer Motion) in 8 topics, with `FAQPage` JSON-LD. |
| **Contact** (`/contact`) | Spam protection (honeypot, 3s submit time check, sliding window rate limits, salted IP hashing). Messages are saved to the database first, then emailed with Resend. |
| **Feedback** (`/feedback`) | Bug reports with type, severity, steps to repeat, automatic non-sensitive browser details and screenshots (PNG/JPEG/WebP, file signature check, EXIF data removed). |
| **Security** (`/security`) | A plain explanation of AES-256-GCM encryption, keeping users' data separate, SSRF defense, upload screening and how to report vulnerabilities. No unverified certifications. |
| **Help Center** (`/help`, `/help/[slug]`) | Markdown articles (`/content/help/*.md`) with instant search, category sidebar, breadcrumbs (`BreadcrumbList` JSON-LD), previous/next links and related articles. |

---

## 🧩 Phase 8 and Recent Updates

- [x] **Model Manager** ("Configure models" and "Fetch all models"):
  - Model list adapters for OpenRouter, Google Gemini, Anthropic, OpenAI, Groq, ChatGPT Plan, OmniRoute and custom OpenAI-compatible endpoints.
  - A `connection_models` table in Neon Postgres that merges safely on refresh (keeping selections, pins and recent test status), plus `keyTier` tracking on `connections`.
  - A virtualized model list (`@tanstack/react-virtual`) with purpose tabs, tier/status/capability filters, shift-click and keyboard navigation, limited testing (max 10, auto-pause on 429) and pickers for TTS, Embeddings and Background models.
- [x] **New hero and brand:**
  - Interactive hero video preview with no YouTube controls, over a `<MagicRings />` WebGL background.
  - Official `brand-kit` app icon (`#7C3AED`), favicons, `site.webmanifest` and social sharing (OpenGraph) card.
  - Minimal loading screen with rotating text (`src/app/loading.tsx`), **Chat** as the default mode and **F11 full-screen focus** in Learn mode.
- [x] **Example Use Cases** (`/use-cases`): Real study workflows (midterm prep, solving textbook problems from photos, summarizing research, retesting with active recall and listening on your commute).
- [x] **Legal pages** (`/privacy`, `/terms`): Full Markdown documents (`/content/legal/*.md`) with a table of contents, effective dates and legal review notices.
- [x] **Owner inbox** (`/admin/inbox`): A private inbox for contact messages and feedback, with status filters, private notes and server-side permission checks (others get HTTP 404; `noindex`).

### 🔧 Helper Scripts

| Command | What it does |
| :--- | :--- |
| `npm run check:placeholders` | Finds every `[[CONFIRM: ...]]` placeholder in config and content files. |
| `npm run check:links` | Checks that all internal links on marketing and docs pages work. |
| `node scripts/cleanup-ip-hashes.mjs` | Anonymizes IP hashes older than the 30-day retention period. |