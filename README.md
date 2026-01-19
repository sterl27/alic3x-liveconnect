# Alic3X LiveConnect

Alic3X LiveConnect is a real-time AI assistant backend built with Node.js, Express, and Socket.IO. It integrates powerful AI services to provide interactive voice and text capabilities.

## Features

- **Real-time Communication**: Low-latency bi-directional communication using Socket.IO.
- **AI Intelligence**: Powered by OpenAI (GPT-3.5/GPT-4) for natural language processing.
- **Voice Response**: High-quality, low-latency Text-to-Speech generation using ElevenLabs (Flash v2.5 model).
- **Persistence**: Database integration with Supabase for storing conversation history and state.
- **TypeScript**: Written in TypeScript for type safety and maintainability.

## Integrations

- **OpenAI**: Chat completions.
- **ElevenLabs**: Text-to-Speech generation.
- **Supabase**: Database and authentication (optional).

## Prerequisites

- Node.js (v18 or higher)
- npm
- API Keys for:
  - OpenAI
  - ElevenLabs
  - Supabase (URL & Key)

## Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository_url>
    cd alic3x-liveconnect
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Configuration:**
    Copy the example environment file and update it with your credentials:
    ```bash
    cp .env.example .env
    ```
    
    Edit `.env` and fill in the following:
    - `OPENAI_API_KEY`
    - `ELEVENLABS_API_KEY` & `ELEVENLABS_VOICE_ID`
    - `SUPABASE_URL` & `SUPABASE_KEY`
    - `CORS_ORIGIN` (Optional: comma-separated list of allowed origins)

4. **Frontend Configuration:**

   Navigate to the `frontend` directory and create a `.env.local` file:

   ```bash
   cd frontend
   cp .env.example .env.local
   ```

   Edit `frontend/.env.local` and set:

   - `NEXT_PUBLIC_SOCKET_URL=http://localhost:1979`

## Running the Application

### Backend Development

To run the backend server in development mode (with hot-reloading):

```bash
npm run dev:backend
```

The server will start on port 1979 (default).

### Frontend Development

To run the frontend Next.js application:

```bash
cd frontend
npm run dev
```

The application will be available at `http://localhost:3000`.

### Production

To build and run for production:

```bash
npm run build
npm start
```

## Project Structure

- `backend/src/aliceAssistant.ts`: Main entry point for the backend server.
- `.env`: Environment configuration file.
- `package.json`: Project dependencies and scripts.

## License

[MIT](LICENSE)
