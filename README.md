# Alic3X LiveConnect

Alic3X LiveConnect is a comprehensive, real-time AI assistant platform. It features a dual-architecture system with a Node.js/Express backend for orchestration and a Next.js frontend for a modern, interactive user interface.

## ✨ Features

- **Real-time Voice & Text**: Seamless bi-directional communication using Socket.IO.
- **AI Intelligence**: Powered by **OpenAI** (GPT-4o-mini/GPT-4) for context-aware natural conversations.
- **Voice Capabilities**: 
  - **Text-to-Speech (TTS)**: Ultra-low latency voice generation via **ElevenLabs** (Flash v2.5 model).
  - **Speech-to-Text (STT)**: Real-time microphone transcription using the Web Speech API.
- **Memory & Persistence**: Full conversation history saved to **Supabase** (PostgreSQL) for continuity.
- **Modern UI**: Built with **Next.js 14**, **Tailwind CSS**, and **Lucide React** for a premium dark-mode aesthetic.
- **Type Safety**: Full interaction typed with TypeScript across backend and frontend.

## 🏗 System Architecture

The project is structured as a monorepo:

- **`backend/`**: Node.js + Express + Socket.IO server. Handles AI processing, TTS generation, and database operations.
  - Entry point: `src/aliceAssistant.ts`
  - Port: `1979`
- **`frontend/`**: Next.js App Router application.
  - Page: `src/app/page.tsx`
  - Port: `3001`

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- npm
- Supabase Account
- API Keys: OpenAI, ElevenLabs

### Installation

1. **Clone the repository:**

   ```bash
   git clone <repository_url>
   cd alic3x-liveconnect
   ```

2. **Install dependencies:**

   ```bash
   npm install
   # This installs dependencies for both root, backend, and frontend
   ```

3. **Environment Setup:**

   Create a `.env` file in the root directory:

   ```bash
   cp .env.example .env
   ```

   **Required Variables:**
   ```ini
   # OpenAI
   OPENAI_API_KEY=sk-...
   OPENAI_MODEL=gpt-4o-mini

   # ElevenLabs (Voice)
   ELEVENLABS_API_KEY=...
   ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM

   # Supabase (Database)
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_KEY=your-public-anon-key
   ```

### 🗄 Database Setup (Supabase)

To enable chat history, you need to create the `messages` table in your Supabase project.

1. Go to your Supabase Dashboard > **SQL Editor**.
2. Run the following SQL command (also located in `backend/schema.sql`):

   ```sql
   create table if not exists messages (
     id bigint primary key generated always as identity,
     role text not null check (role in ('user', 'assistant')),
     content text not null,
     created_at timestamptz default now()
   );
   ```

### 🏃‍♂️ Running the Application

We use `concurrently` to run both the backend and frontend with a single command:

```bash
npm run dev
```

- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:1979
- **Health Check**: http://localhost:1979/health

## 🛠 Manual Commands

If you prefer running services separately:

- **Backend only**:
  ```bash
  npm run dev:backend
  ```

- **Frontend only**:
  ```bash
  npm run dev:frontend
  ```

## 🔐 Troubleshooting

- **Database Connection**: Run `node check_db.js` to verify your Supabase connection and table status.
- **Microphone Issues**: Ensure you are using a browser that supports the Web Speech API (Chrome, Edge, Safari) and have granted microphone permissions.

## License

[MIT](LICENSE)
